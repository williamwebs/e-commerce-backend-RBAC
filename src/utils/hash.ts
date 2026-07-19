import argon2 from "argon2";
import { createHash, randomBytes } from "crypto";

const PASSWORD_HASH_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456, // 19 MB of memory
  timeCost: 2, // 2 iterations
  parallelism: 1,
};

export const hashPassword = async (plainText: string): Promise<string> => {
  return await argon2.hash(plainText, PASSWORD_HASH_OPTIONS);
};

export const verifyPassword = async (
  hash: string,
  plain: string,
): Promise<boolean> => {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
};

export const DUMMY_PASSWORD = await argon2.hash(
  "this-is-not-a-real-password",
  PASSWORD_HASH_OPTIONS,
);

export const hashToken = (rawToken: string): string => {
  return createHash("sha256").update(rawToken).digest("hex");
};

export const generateRandomToken = (): string => {
  return randomBytes(32).toString("base64url");
};
