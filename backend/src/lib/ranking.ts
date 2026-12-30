import { prisma } from "./prisma.js";
import { getIO } from "./socket.js";

export interface RankedItem {
  id: number;
  name: string;
  votes: number;
  points: number;
  percentage: number;
  addedById: number | null;
}

export interface PollStats {
  items: RankedItem[];
  totalVotes: number;
  totalPoints: number;
  uniqueVoters: number;
}

export function isPollClosed(poll: {
  isClosed: boolean;
  expiresAt: Date | null;
}): boolean {
  if (poll.isClosed) return true;
  if (poll.expiresAt && poll.expiresAt.getTime() <= Date.now()) return true;
  return false;
}

export async function getRankedItems(listId: number): Promise<PollStats> {
  const [poll, rawItems, allVotes] = await Promise.all([
    prisma.list.findUnique({
      where: { id: listId },
      select: { voteMode: true },
    }),
    prisma.item.findMany({
      where: { listId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        addedById: true,
      },
    }),
    prisma.vote.findMany({
      where: { listId },
      select: {
        itemId: true,
        voterKey: true,
        points: true,
      },
    }),
  ]);

  const voteCountMap = new Map<number, number>();
  const pointsMap = new Map<number, number>();
  const uniqueVotersSet = new Set<string>();

  for (const vote of allVotes) {
    uniqueVotersSet.add(vote.voterKey);
    voteCountMap.set(vote.itemId, (voteCountMap.get(vote.itemId) || 0) + 1);
    pointsMap.set(vote.itemId, (pointsMap.get(vote.itemId) || 0) + vote.points);
  }

  const totalVotes = allVotes.length;
  const totalPoints = allVotes.reduce((sum, v) => sum + v.points, 0);
  const isRanked = poll?.voteMode === "RANKED";
  const denominator = isRanked ? totalPoints : totalVotes;

  const items: RankedItem[] = rawItems.map((item) => {
    const votes = voteCountMap.get(item.id) || 0;
    const points = pointsMap.get(item.id) || 0;
    const score = isRanked ? points : votes;
    const percentage =
      denominator > 0 ? Math.round((score / denominator) * 100) : 0;

    return {
      id: item.id,
      name: item.name,
      votes,
      points,
      percentage,
      addedById: item.addedById,
    };
  });

  items.sort((a, b) => {
    if (isRanked && b.points !== a.points) return b.points - a.points;
    if (b.votes !== a.votes) return b.votes - a.votes;
    return a.id - b.id;
  });

  return {
    items,
    totalVotes,
    totalPoints,
    uniqueVoters: uniqueVotersSet.size,
  };
}

export async function broadcastList(listId: number) {
  const stats = await getRankedItems(listId);
  const poll = await prisma.list.findUnique({
    where: { id: listId },
    select: { isClosed: true, expiresAt: true },
  });

  getIO()
    .to(`list:${listId}`)
    .emit("list-updated", {
      listId,
      ...stats,
      isClosed: poll ? isPollClosed(poll) : false,
    });
}
