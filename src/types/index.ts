export type UserRole = "BUYER" | "SELLER" | "SERVICE" | "ADMIN";

export interface TokenPayload {
  userId: string;
  role: UserRole;
}

export interface ProductQueryFilters {
  search?: string;
  categoryId?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "price" | "name" | "createdAt";
  sortOrder?: "asc" | "desc";
  cursor?: string;
  limit?: number;
}
