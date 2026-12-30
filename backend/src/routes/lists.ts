import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { generateUniqueListCode } from "../lib/code.js";
import { broadcastList, getRankedItems, isPollClosed } from "../lib/ranking.js";
import { optionalAuth, requireAuth, resolveVoterKey } from "../middleware/auth.js";

const router = Router();

const createListSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(120),
  description: z.string().trim().max(300).optional(),
  category: z.string().trim().min(1).max(32).optional(),
  voteMode: z.enum(["SINGLE", "MULTIPLE", "RANKED"]).default("SINGLE"),
  maxChoices: z.number().int().min(1).max(10).optional(),
  visibility: z.enum(["PUBLIC", "UNLISTED"]).default("PUBLIC"),
  hideResultsUntilVoted: z.boolean().default(false),
  allowOptionAdd: z.boolean().default(false),
  expiresIn: z.enum(["never", "1h", "24h", "7d"]).default("never"),
  items: z
    .array(z.string().trim().min(1).max(120))
    .min(2, "Add at least 2 options")
    .max(20, "Maximum 20 options allowed"),
});

const createItemSchema = z.object({
  name: z.string().trim().min(1, "Option name is required").max(120),
});

const updatePollSchema = z.object({
  isClosed: z.boolean().optional(),
});

const castVoteSchema = z.object({
  itemId: z.number().int().positive().optional(),
  itemIds: z.array(z.number().int().positive()).max(10).optional(),
});

function computeExpiresAt(expiresIn: string): Date | null {
  const now = Date.now();
  if (expiresIn === "1h") return new Date(now + 60 * 60 * 1000);
  if (expiresIn === "24h") return new Date(now + 24 * 60 * 60 * 1000);
  if (expiresIn === "7d") return new Date(now + 7 * 24 * 60 * 60 * 1000);
  return null;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Get polls: public explore feed OR ?mine=true for Creator Dashboard
router.get("/", optionalAuth, async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const category =
    typeof req.query.category === "string" ? req.query.category.trim() : "";
  const sort = typeof req.query.sort === "string" ? req.query.sort : "trending";
  const mine = req.query.mine === "true";

  const where: Record<string, unknown> = {};

  if (mine) {
    if (typeof res.locals.userId !== "number") {
      res.status(401).json({ error: "Please log in to view your polls" });
      return;
    }
    where.ownerId = res.locals.userId;
  } else {
    where.visibility = "PUBLIC";
  }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { code: { equals: q.toUpperCase() } },
    ];
  }

  if (category && category !== "All") {
    where.category = category;
  }

  const lists = await prisma.list.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      title: true,
      description: true,
      category: true,
      voteMode: true,
      maxChoices: true,
      visibility: true,
      hideResultsUntilVoted: true,
      allowOptionAdd: true,
      isClosed: true,
      expiresAt: true,
      createdAt: true,
      owner: { select: { id: true, name: true } },
      items: {
        select: {
          name: true,
          votes: {
            select: { voterKey: true, points: true },
          },
        },
      },
    },
  });

  const formatted = lists.map((list) => {
    const uniqueVoters = new Set<string>();
    let totalVotes = 0;
    let topItem: { name: string; score: number } | null = null;

    for (const item of list.items) {
      let itemScore = 0;
      for (const v of item.votes) {
        uniqueVoters.add(v.voterKey);
        totalVotes += 1;
        itemScore += list.voteMode === "RANKED" ? v.points : 1;
      }
      if (!topItem || itemScore > topItem.score) {
        topItem = { name: item.name, score: itemScore };
      }
    }

    const closed = isPollClosed(list);

    return {
      id: list.id,
      code: list.code,
      title: list.title,
      description: list.description,
      category: list.category,
      voteMode: list.voteMode,
      maxChoices: list.maxChoices,
      visibility: list.visibility,
      hideResultsUntilVoted: list.hideResultsUntilVoted,
      allowOptionAdd: list.allowOptionAdd,
      isClosed: closed,
      expiresAt: list.expiresAt,
      createdAt: list.createdAt,
      owner: list.owner,
      itemCount: list.items.length,
      totalVotes,
      uniqueVoters: uniqueVoters.size,
      topItem: topItem && topItem.score > 0 ? topItem : null,
    };
  });

  if (sort === "votes") {
    formatted.sort((a, b) => b.uniqueVoters - a.uniqueVoters || b.totalVotes - a.totalVotes);
  } else if (sort === "trending") {
    formatted.sort((a, b) => {
      if (a.isClosed !== b.isClosed) return a.isClosed ? 1 : -1;
      return b.uniqueVoters - a.uniqueVoters || b.createdAt.getTime() - a.createdAt.getTime();
    });
  }

  res.json(formatted);
});

// Create a new poll (login required)
router.post("/", requireAuth, async (req, res) => {
  const result = createListSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0]?.message || "Invalid input" });
    return;
  }

  const uniqueItems = Array.from(
    new Set(result.data.items.map((n) => n.trim()).filter(Boolean))
  );
  if (uniqueItems.length < 2) {
    res.status(400).json({ error: "Please provide at least 2 distinct options" });
    return;
  }

  const code = await generateUniqueListCode();
  const voteMode = result.data.voteMode;
  const maxChoices =
    voteMode === "SINGLE"
      ? 1
      : voteMode === "RANKED"
      ? Math.min(3, uniqueItems.length)
      : Math.min(result.data.maxChoices || 2, uniqueItems.length);

  const list = await prisma.list.create({
    data: {
      code,
      title: result.data.title,
      description: result.data.description || null,
      category: result.data.category || "General",
      voteMode,
      maxChoices,
      visibility: result.data.visibility,
      hideResultsUntilVoted: result.data.hideResultsUntilVoted,
      allowOptionAdd: result.data.allowOptionAdd,
      expiresAt: computeExpiresAt(result.data.expiresIn),
      ownerId: res.locals.userId,
      items: {
        create: uniqueItems.map((name) => ({
          name,
          addedById: res.locals.userId,
        })),
      },
    },
    select: {
      id: true,
      code: true,
      title: true,
    },
  });

  res.status(201).json(list);
});

// Get one poll by numeric ID or 6-char alphanumeric room code (public access, no login needed)
router.get("/:idOrCode", optionalAuth, async (req, res) => {
  const rawParam = String(req.params.idOrCode || "").trim();
  const isNumeric = /^\d+$/.test(rawParam);

  const list = await prisma.list.findUnique({
    where: isNumeric ? { id: Number(rawParam) } : { code: rawParam.toUpperCase() },
    select: {
      id: true,
      code: true,
      title: true,
      description: true,
      category: true,
      voteMode: true,
      maxChoices: true,
      visibility: true,
      hideResultsUntilVoted: true,
      allowOptionAdd: true,
      isClosed: true,
      expiresAt: true,
      createdAt: true,
      owner: { select: { id: true, name: true } },
    },
  });

  if (!list) {
    res.status(404).json({ error: "Poll not found. Check the room code and try again." });
    return;
  }

  const stats = await getRankedItems(list.id);
  const voterKey = resolveVoterKey(req, res);

  let myVotes: number[] = [];
  let myRanks: number[] = [];

  if (voterKey) {
    const existingVotes = await prisma.vote.findMany({
      where: { listId: list.id, voterKey },
      orderBy: [{ rank: "asc" }, { createdAt: "asc" }],
      select: { itemId: true, rank: true },
    });
    myVotes = existingVotes.map((v) => v.itemId);
    myRanks = existingVotes
      .filter((v) => v.rank !== null)
      .sort((a, b) => (a.rank || 0) - (b.rank || 0))
      .map((v) => v.itemId);
  }

  res.json({
    ...list,
    isClosed: isPollClosed(list),
    ...stats,
    myVotes,
    myRanks,
  });
});

// Unified atomic voting endpoint (handles SINGLE switch, MULTIPLE cap, and RANKED 3/2/1 pts)
router.post("/:id/vote", optionalAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid poll id" });
    return;
  }

  const voterKey = resolveVoterKey(req, res);
  if (!voterKey) {
    res.status(400).json({ error: "Missing voter identifier" });
    return;
  }

  const parsed = castVoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid vote payload" });
    return;
  }

  const poll = await prisma.list.findUnique({
    where: { id: listId },
    include: { items: { select: { id: true } } },
  });

  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  if (isPollClosed(poll)) {
    res.status(403).json({ error: "This poll is closed and no longer accepts votes" });
    return;
  }

  const validItemIds = new Set(poll.items.map((i) => i.id));
  const userId = typeof res.locals.userId === "number" ? res.locals.userId : null;

  if (poll.voteMode === "SINGLE") {
    const itemId = parsed.data.itemId;
    if (!itemId || !validItemIds.has(itemId)) {
      res.status(400).json({ error: "Please select a valid option" });
      return;
    }

    const myVotes = await prisma.$transaction(async (tx) => {
      const existing = await tx.vote.findMany({
        where: { listId, voterKey },
        select: { itemId: true },
      });

      const alreadyVotedSame = existing.some((v) => v.itemId === itemId);

      // Remove ALL previous votes by this voter in this poll (strict single-choice guarantee)
      await tx.vote.deleteMany({ where: { listId, voterKey } });

      if (alreadyVotedSame && existing.length === 1) {
        return [] as number[];
      }

      await tx.vote.create({
        data: {
          listId,
          itemId,
          voterKey,
          userId,
          rank: null,
          points: 1,
        },
      });
      return [itemId];
    });

    await broadcastList(listId);
    const stats = await getRankedItems(listId);
    res.json({ myVotes, myRanks: [], ...stats });
    return;
  }

  if (poll.voteMode === "MULTIPLE") {
    const itemId = parsed.data.itemId;
    if (!itemId || !validItemIds.has(itemId)) {
      res.status(400).json({ error: "Please select a valid option" });
      return;
    }

    const existing = await prisma.vote.findMany({
      where: { listId, voterKey },
      select: { itemId: true },
    });
    const hasItem = existing.some((v) => v.itemId === itemId);

    if (hasItem) {
      await prisma.vote.deleteMany({ where: { listId, voterKey, itemId } });
    } else {
      if (existing.length >= poll.maxChoices) {
        res.status(400).json({
          error: `You can select up to ${poll.maxChoices} ${
            poll.maxChoices === 1 ? "option" : "options"
          } in this poll`,
        });
        return;
      }
      await prisma.vote.create({
        data: {
          listId,
          itemId,
          voterKey,
          userId,
          rank: null,
          points: 1,
        },
      });
    }

    const updated = await prisma.vote.findMany({
      where: { listId, voterKey },
      select: { itemId: true },
    });

    await broadcastList(listId);
    const stats = await getRankedItems(listId);
    res.json({
      myVotes: updated.map((v) => v.itemId),
      myRanks: [],
      ...stats,
    });
    return;
  }

  // RANKED mode: ordered top-3 choices -> 1st = 3 pts, 2nd = 2 pts, 3rd = 1 pt
  const rawIds = parsed.data.itemIds || [];
  const uniqueOrderedIds = Array.from(new Set(rawIds)).filter((id) =>
    validItemIds.has(id)
  );
  const maxRank = Math.min(3, poll.items.length);
  const finalIds = uniqueOrderedIds.slice(0, maxRank);

  await prisma.$transaction(async (tx) => {
    await tx.vote.deleteMany({ where: { listId, voterKey } });

    if (finalIds.length > 0) {
      await tx.vote.createMany({
        data: finalIds.map((itemId, index) => ({
          listId,
          itemId,
          voterKey,
          userId,
          rank: index + 1,
          points: 3 - index, // 1st = 3 pts, 2nd = 2 pts, 3rd = 1 pt
        })),
      });
    }
  });

  await broadcastList(listId);
  const stats = await getRankedItems(listId);
  res.json({ myVotes: finalIds, myRanks: finalIds, ...stats });
});

// Update poll status (Open / Close) — owner only
router.patch("/:id", requireAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid poll id" });
    return;
  }

  const parsed = updatePollSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid update payload" });
    return;
  }

  const list = await prisma.list.findUnique({ where: { id: listId } });
  if (!list) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  if (list.ownerId !== res.locals.userId) {
    res.status(403).json({ error: "Only the poll creator can update this poll" });
    return;
  }

  const updated = await prisma.list.update({
    where: { id: listId },
    data: {
      ...(typeof parsed.data.isClosed === "boolean"
        ? { isClosed: parsed.data.isClosed }
        : {}),
    },
    select: { id: true, isClosed: true, expiresAt: true },
  });

  await broadcastList(listId);
  res.json({ ...updated, isClosed: isPollClosed(updated) });
});

// Reset all votes on a poll — owner only
router.post("/:id/reset", requireAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid poll id" });
    return;
  }

  const list = await prisma.list.findUnique({ where: { id: listId } });
  if (!list) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  if (list.ownerId !== res.locals.userId) {
    res.status(403).json({ error: "Only the poll creator can reset votes" });
    return;
  }

  await prisma.vote.deleteMany({ where: { listId } });
  await broadcastList(listId);
  const stats = await getRankedItems(listId);
  res.json({ reset: true, myVotes: [], myRanks: [], ...stats });
});

// Export poll results as CSV — owner only
router.get("/:id/export", requireAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid poll id" });
    return;
  }

  const list = await prisma.list.findUnique({
    where: { id: listId },
    select: { id: true, code: true, title: true, voteMode: true, ownerId: true },
  });

  if (!list) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  if (list.ownerId !== res.locals.userId) {
    res.status(403).json({ error: "Only the poll creator can export results" });
    return;
  }

  const stats = await getRankedItems(listId);
  const header =
    list.voteMode === "RANKED"
      ? ["Rank", "Option", "Points", "Votes", "Percentage"]
      : ["Rank", "Option", "Votes", "Percentage"];

  const rows = stats.items.map((item, idx) =>
    list.voteMode === "RANKED"
      ? [idx + 1, item.name, item.points, item.votes, `${item.percentage}%`]
      : [idx + 1, item.name, item.votes, `${item.percentage}%`]
  );

  const csvLines = [
    header.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ];

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="votexrank-${list.code}-results.csv"`
  );
  res.send(csvLines.join("\n"));
});

// Delete a poll — owner only
router.delete("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid poll id" });
    return;
  }

  const list = await prisma.list.findUnique({ where: { id } });
  if (!list) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  if (list.ownerId !== res.locals.userId) {
    res.status(403).json({ error: "Only the creator can delete this poll" });
    return;
  }

  await prisma.list.delete({ where: { id } });
  res.json({ deleted: true, id });
});

// Add an option to a poll (owner always; other signed-in users only if allowOptionAdd is true)
router.post("/:id/items", requireAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid poll id" });
    return;
  }

  const result = createItemSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0]?.message || "Invalid option" });
    return;
  }

  const list = await prisma.list.findUnique({ where: { id: listId } });
  if (!list) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  const isOwner = list.ownerId === res.locals.userId;
  if (!isOwner && !list.allowOptionAdd) {
    res.status(403).json({ error: "The creator has disabled adding new options" });
    return;
  }

  if (isPollClosed(list)) {
    res.status(403).json({ error: "Cannot add options to a closed poll" });
    return;
  }

  const item = await prisma.item.create({
    data: {
      name: result.data.name,
      listId,
      addedById: res.locals.userId,
    },
    select: { id: true, name: true, listId: true },
  });

  await broadcastList(listId);
  res.status(201).json(item);
});

export default router;
