import { compare, hash } from "bcryptjs";

function cost(): number {
  return process.env.NODE_ENV === "test" ? 4 : 10;
}

export function hashPassword(password: string): Promise<string> {
  return hash(password, cost());
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return compare(password, passwordHash);
}
