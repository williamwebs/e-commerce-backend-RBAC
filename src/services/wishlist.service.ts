import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/apiError.js";

export const getWishlists = async (userId: string) => {
  const wishlist = await prisma.wishlist.findMany({
    where: { userId },
    select: { id: true, name: true, note: true },
  });

  if (wishlist.length === 0) {
    return { items: [], total: 0 };
  }

  return { items: wishlist, total: wishlist.length };
};

export const getWishlistById = async (userId: string, wishlistId: string) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId, id: wishlistId },
    include: { wishListItem: true },
  });

  if (!wishlist) throw new ApiError(404, "Wishlist with ID not found");

  return wishlist;
};

export const createWishlist = async (
  userId: string,
  name: string,
  note?: string,
) => {
  const wishlist = await prisma.wishlist.create({
    data: { userId, name, note },
  });

  return wishlist;
};

export const addToWishlist = async (
  userId: string,
  wishlistId: string,
  productId: string,
) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId, id: wishlistId },
  });
  if (!wishlist) throw new ApiError(404, "Wishlist not found");

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new ApiError(404, "Product not found");

  const existingWishlistItem = await prisma.wishlistItem.findUnique({
    where: {
      wishlistId_productId: {
        wishlistId,
        productId,
      },
    },
  });

  if (existingWishlistItem)
    throw new ApiError(409, "Product already exists in the wishist");

  const newWishlist = await prisma.wishlistItem.create({
    data: {
      wishlistId,
      productId,
    },
  });

  return newWishlist;
};

export const removeFromWishlist = async (
  userId: string,
  wishlistId: string,
  productId: string,
) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId, id: wishlistId },
  });
  if (!wishlist) throw new ApiError(404, "Wishlist with ID not found");

  const wishlistItem = await prisma.wishlistItem.delete({
    where: {
      wishlistId_productId: {
        wishlistId,
        productId,
      },
    },
  });

  return { message: "Product removed from wishlist" };
};

export const deleteWishlist = async (userId: string, wishlistId: string) => {
  const wishlist = await prisma.wishlist.delete({
    where: { userId, id: wishlistId },
  });

  return { message: `${wishlist.name} deleted from wishlists` };
};
