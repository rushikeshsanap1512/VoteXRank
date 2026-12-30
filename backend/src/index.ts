import "dotenv/config";
import { createServer } from "node:http";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import listsRouter from "./routes/lists.js";
import itemsRouter from "./routes/items.js";
import { initSocket } from "./lib/socket.js";

const app = express();

const allowedOrigin = process.env.FRONTEND_URL || "*";
app.use(
  cors({
    origin: allowedOrigin === "*" ? "*" : [allowedOrigin, "http://localhost:5173"],
    credentials: false,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "VoteXRank",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
  });
});

app.use("/auth", authRouter);
app.use("/lists", listsRouter);
app.use("/items", itemsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled server error:", err);
  res.status(500).json({ error: "Internal server error" });
});

const httpServer = createServer(app);
initSocket(httpServer);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`VoteXRank API running on http://localhost:${PORT}`);
});
