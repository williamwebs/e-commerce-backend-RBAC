import { Request, Response } from "express";
import * as wishlistService from "../services/wishlist.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";

export const getWishlists = asyncHandler(
  async (req: Request, res: Response) => {
    const wishlists = await wishlistService.getWishlists(req.user!.id);
    return res.status(200).json({
      success: true,
      message: "Wishlists fetched successfully",
      data: wishlists,
    });
  },
);

export const getWishlistById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id;
    if (typeof id !== "string" || id.length === 0)
      throw new ApiError(404, "Wishlist ID is required");

    const wishlist = await wishlistService.getWishlistById(req.user!.id, id);

    return res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      data: wishlist,
    });
  },
);

export const createWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, note } = req.body;
    const wishlist = await wishlistService.createWishlist(
      req.user!.id,
      name,
      note,
    );

    return res.status(201).json({
      success: true,
      message: "Wishlist created successfully",
      data: wishlist,
    });
  },
);

export const removeFromWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    const { wishlistId, productId } = req.params;
    if (
      typeof wishlistId !== "string" ||
      wishlistId.length === 0 ||
      typeof productId !== "string" ||
      productId.length === 0
    )
      throw new ApiError(404, "Wishlist / Product ID is required");

    const wishlist = await wishlistService.removeFromWishlist(
      req.user!.id,
      wishlistId,
      productId,
    );

    return res.status(200).json({
      success: true,
      message: wishlist.message,
    });
  },
);

export const addToWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    const wishlistId = req.params.wishlistId;
    if (typeof wishlistId !== "string" || wishlistId.length === 0)
      throw new ApiError(400, "Wishlist ID is required");

    const { productId } = req.body;
    const wishlist = await wishlistService.addToWishlist(
      req.user!.id,
      wishlistId,
      productId,
    );

    return res.status(201).json({
      success: true,
      message: "Item added to wishlist",
      data: wishlist,
    });
  },
);

export const deleteWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    const { wishlistId } = req.params;
    if (typeof wishlistId !== "string" || wishlistId.length === 0)
      throw new ApiError(404, "Wishlist ID is required");

    const wishlist = await wishlistService.deleteWishlist(
      req.user!.id,
      wishlistId,
    );

    return res.status(200).json({
      success: true,
      message: wishlist.message,
    });
  },
);
