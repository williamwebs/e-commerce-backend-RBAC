import { config } from "dotenv";

config({
  path: `.env.${process.env.NODE_ENV || "development"}.local`,
});

export const {
  NODE_ENV,
  DATABASE_URL,
  PORT,
  CORS_ORIGIN,
  SESSION_COOKIE_NAME,
  ACCESS_TOKEN_SECRET,
} = process.env;
