import { SigninInput, SignupInput } from "../validators/auth.validator.js";
import { ApiError } from "../utils/apiError.js";
import { prisma } from "../lib/prisma.js";
import { DUMMY_PASSWORD, hashPassword, verifyPassword } from "../utils/hash.js";
import { createSession, rotateSession } from "../lib/session.js";
import logger from "../utils/logger.js";
import { Prisma } from "../../prisma/generated/prisma/client.js";
import { signAccessToken } from "../utils/tokens.js";

export const signup = async (
  input: SignupInput,
  metadata?: { userAgent?: string; ip?: string },
) => {
  const { email, name, password, role } = input;

  //   const existing = await prisma.user.findUnique({ where: { email } });

  //   if (existing)
  //     throw new ApiError(409, "An account with this email already exists");

  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
    const { rawToken, expiresAt } = await createSession(user.id, metadata);
    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    return { user, accessToken, session: { rawToken, expiresAt } };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ApiError(409, "An account with this email already exists");
    }
    logger.error(`[AUTH_SERVICE] Error creating user: ${error}`);
    throw error;
  }
};

export const signin = async (
  input: SigninInput,
  metadata?: { userAgent?: string; ip?: string },
) => {
  const { email, password } = input;

  const user = await prisma.user.findUnique({ where: { email } });

  const defaultError = () => {
    throw new ApiError(400, "Invalid email or password");
  };

  if (!user) {
    await verifyPassword(DUMMY_PASSWORD, password);
    return defaultError();
  }

  const isValid = await verifyPassword(user.passwordHash, password);

  if (!isValid) return defaultError();

  const { passwordHash: _, ...safeUser } = user;

  const { rawToken, expiresAt } = await createSession(user.id, metadata);
  const accessToken = signAccessToken({ userId: user.id, role: user.role });
  return { user: safeUser, accessToken, session: { rawToken, expiresAt } };
};

export const refresh = async (
  currentRawToken: string,
  metadata?: { userAgent?: string; ip?: string },
) => {
  const newSessionResult = await rotateSession(currentRawToken, metadata);

  if (!newSessionResult) throw new ApiError(401, "Invalid session");

  const accessToken = signAccessToken({
    userId: newSessionResult.userId,
    role: newSessionResult.role,
  });

  return {
    newRefreshToken: newSessionResult.rawToken,
    expiresAt: newSessionResult.expiresAt,
    accessToken,
  };
};
