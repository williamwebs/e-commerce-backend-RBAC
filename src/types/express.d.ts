import { Product } from "../../prisma/generated/prisma/client.ts";
import { UserRole } from "./index.ts";

export interface AuthUser {
  id: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      product?: Product
    }
  }
}

export {};
