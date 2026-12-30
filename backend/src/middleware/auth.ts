import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

function extractUserId(req: Request): number | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }

  const token = header.slice(7);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }

  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload === "string" || typeof payload.userId !== "number") {
      return null;
    }
    return payload.userId;
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const userId = extractUserId(req);
  if (userId === null) {
    res.status(401).json({ error: "Please log in to continue" });
    return;
  }
  res.locals.userId = userId;
  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const userId = extractUserId(req);
  if (userId !== null) {
    res.locals.userId = userId;
  }
  next();
}

export function resolveVoterKey(req: Request, res: Response): string | null {
  if (typeof res.locals.userId === "number") {
    return `u:${res.locals.userId}`;
  }

  const rawGuestId = req.headers["x-voter-id"];
  if (typeof rawGuestId === "string") {
    const cleaned = rawGuestId.trim();
    if (/^[a-zA-Z0-9_-]{8,64}$/.test(cleaned)) {
      return `g:${cleaned}`;
    }
  }

  return null;
}
