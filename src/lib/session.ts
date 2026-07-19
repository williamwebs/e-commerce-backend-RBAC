import { UserRole } from "../types/index.js";
import { generateRandomToken, hashToken } from "../utils/hash.js";
import { prisma } from "./prisma.js";

export const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export interface SessionWithUser {
  id: string;
  userId: string;
  expiresAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
}

export interface SessionMetadata {
  ip?: string;
  userAgent?: string;
}

export const createSession = async (
  userId: string,
  metadata?: SessionMetadata,
): Promise<{ rawToken: string; expiresAt: Date }> => {
  // generate the token and expiry date
  const rawToken = generateRandomToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  // save session in db
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(rawToken),
      expiresAt,
      ipAddress: metadata?.ip,
      userAgent: metadata?.userAgent?.slice(0, 255),
    },
  });

  return { rawToken, expiresAt };
};

export const rotateSession = async (
  rawToken: string,
  metadata?: SessionMetadata,
): Promise<{
  rawToken: string;
  expiresAt: Date;
  userId: string;
  role: UserRole;
} | null> => {
  const tokenHash = hashToken(rawToken);

  const oldSession = await prisma.session.findUnique({ where: { tokenHash } });

  if (!oldSession) return null;

  // Replay detection: this token was already rotated once before.
  // Someone using it again means it's either the real user replaying an
  // old request, or an attacker who stole it after it was already rotated.
  // Either way, kill the whole chain and force a fresh login.
  if (oldSession.revokedAt !== null) {
    await invalidateAllUserSessions(oldSession.userId);
    return null;
  }

  // Naturally expired — nothing to rotate, treat as a dead session.
  if (oldSession.expiresAt.getTime() < Date.now()) {
    await prisma.session
      .delete({ where: { id: oldSession.id } })
      .catch(() => {});
    return null;
  }

  // Get user once we know the session is actually valid
  const user = await prisma.user.findUnique({
    where: { id: oldSession.userId },
  });

  if (!user) return null;

  const newRawToken = generateRandomToken();
  const newExpiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  // Create the new session row and revoke the old one atomically —
  // if one write fails, both roll back, so we never end up with two
  // simultaneously "live" sessions for the same chain link.
  const newSession = await prisma.$transaction(async (tx) => {
    const created = await tx.session.create({
      data: {
        userId: oldSession.userId,
        tokenHash: hashToken(newRawToken),
        expiresAt: newExpiresAt,
        ipAddress: metadata?.ip,
        userAgent: metadata?.userAgent?.slice(0, 255),
      },
    });

    await tx.session.update({
      where: {
        id: oldSession.id,
      },
      data: {
        revokedAt: new Date(),
        replacedBySessionId: created.id,
      },
    });

    return created;
  });
  return {
    rawToken: newRawToken,
    expiresAt: newSession.expiresAt,
    userId: newSession.userId,
    role: user.role,
  };
};

export const validateSessionToken = async (
  rawToken: string,
): Promise<SessionWithUser | null> => {
  const tokenHash = hashToken(rawToken);

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: { id: true, email: true, name: true, role: true },
      },
    },
  });

  if (!session) return null;

  // Replay detection here too — this token is being used to access a
  // protected route, but it was already rotated away. Treat as compromised.
  if (session.revokedAt !== null) {
    await invalidateAllUserSessions(session.userId);
    return null;
  }

  // check if expired
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session
      .delete({
        where: {
          id: session.id,
        },
      })
      .catch(() => {});

    return null;
  }

  // Valid — just confirm identity. No rotation here; rotation only
  // happens through an explicit call to rotateSession (the /refresh route).
  return session;
};

export const invalidateSessionToken = async (
  rawToken: string,
): Promise<void> => {
  const tokenHash = hashToken(rawToken);
  await prisma.session.deleteMany({ where: { tokenHash } });
};

export const invalidateAllUserSessions = async (
  userId: string,
): Promise<void> => {
  await prisma.session.deleteMany({ where: { userId } });
};
