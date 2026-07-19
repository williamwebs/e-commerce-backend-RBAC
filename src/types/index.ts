export type UserRole = "BUYER" | "SELLER" | "SERVICE" | "ADMIN";

export interface TokenPayload {
  userId: string;
  role: UserRole;
}