import { randomInt } from "node:crypto";
import { prisma } from "./prisma.js";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const ALL = LETTERS + DIGITS;

function randomAlphanumericCode(length = 6): string {
  // Guarantee at least one letter and one digit so codes are never numeric-only
  const chars: string[] = [
    LETTERS[randomInt(0, LETTERS.length)],
    DIGITS[randomInt(0, DIGITS.length)],
  ];
  for (let i = 2; i < length; i++) {
    chars.push(ALL[randomInt(0, ALL.length)]);
  }
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export async function generateUniqueListCode(): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt++) {
    const code = randomAlphanumericCode(6);
    const existing = await prisma.list.findUnique({
      where: { code },
      select: { id: true },
    });
    if (!existing) return code;
  }
  return randomAlphanumericCode(8);
}
