import { Request, Response } from "express";
import { NODE_ENV, SESSION_COOKIE_NAME } from "../config/env.js";

const isProd = NODE_ENV === "production";
const COOKIE_NAME = SESSION_COOKIE_NAME! || "ecommerce_session_cookie";

export const setSessionCookie = (
  res: Response,
  token: string,
  expiresAt: Date,
): void => {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
};

export const clearSessionCookie = (res: Response): void => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  });
};

export const getSessionCookie = (req: Request): string | undefined => {
  return req.cookies?.[COOKIE_NAME];
};
