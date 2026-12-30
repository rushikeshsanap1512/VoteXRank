import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { broadcastList } from "../lib/ranking.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Delete an option (poll owner or option creator only)
router.delete("/:id", requireAuth, async (req, res) => {
  const itemId = Number(req.params.id);
  if (!Number.isInteger(itemId)) {
    res.status(400).json({ error: "Invalid option id" });
    return;
  }

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: { list: { select: { ownerId: true } } },
  });

  if (!item) {
    res.status(404).json({ error: "Option not found" });
    return;
  }

  const userId = res.locals.userId;
  if (item.list.ownerId !== userId && item.addedById !== userId) {
    res.status(403).json({ error: "Not authorized to delete this option" });
    return;
  }

  await prisma.item.delete({ where: { id: itemId } });
  await broadcastList(item.listId);
  res.json({ deleted: true, id: itemId });
});

export default router;
