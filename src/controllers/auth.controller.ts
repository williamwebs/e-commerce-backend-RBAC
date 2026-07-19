import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as authService from "../services/auth.service.js";
import { getSessionCookie, setSessionCookie } from "../utils/cookies.js";
import { ApiError } from "../utils/apiError.js";

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { user, session, accessToken } = await authService.signup(req.body, {
    userAgent: req.headers["user-agent"],
    ip: req.ip,
  });

  setSessionCookie(res, session.rawToken, session.expiresAt);

  return res.status(201).json({
    success: true,
    data: { message: "User created successfully", user, accessToken },
  });
});

export const signin = asyncHandler(async (req: Request, res: Response) => {
  const { user, session, accessToken } = await authService.signin(req.body, {
    userAgent: req.headers["user-agent"],
    ip: req.ip,
  });

  setSessionCookie(res, session.rawToken, session.expiresAt);

  return res.status(200).json({
    success: true,
    data: {
      message: "User signed in successfully",
      user,
      accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const currentRefreshToken = getSessionCookie(req);

  if (!currentRefreshToken) throw new ApiError(401, "No refresh token");

  const metadata = {
    userAgent: req.headers["user-agent"],
    ip: req.ip,
  };

  const { newRefreshToken, expiresAt, accessToken } = await authService.refresh(
    currentRefreshToken,
    metadata,
  );

  setSessionCookie(res, newRefreshToken, expiresAt);

  return res.status(200).json({
    success: true,
    data: {
      message: "Session refreshed successfully",
      accessToken,
    },
  });
});
