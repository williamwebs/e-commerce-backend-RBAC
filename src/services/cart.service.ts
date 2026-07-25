import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { AddToCartInput } from "../validators/cart.validator.js";

export const getCart = async (userId: string) => {
  const cart = await prisma.cart.findFirst({
    where: { userId, status: "ACTIVE" },
    include: {
      cartItem: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!cart) return { items: [], total: 0 };

   const total = cart.cartItem.reduce(
     (sum, item) => sum + item.quantity,
    //  (sum, item) => sum + item.priceAtAddToCart * item.quantity,
     0,
   );

  return { items: cart.cartItem, total};
};

export const addToCart = async (userId: string, input: AddToCartInput) => {
  const { productId, quantity } = input;
  if (quantity <= 0)
    throw new ApiError(400, "Quantity must be greater than zero");

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, price: true, quantity: true },
  });
  if (!product) throw new ApiError(404, "Product not found");
  if (product.quantity < quantity)
    throw new ApiError(
      400,
      `Insufficient stock. only ${product.quantity} units available`,
    );

  // find existing ative cart or create one for the user
  let cart = await prisma.cart.findFirst({
    where: { userId, status: "ACTIVE" },
  });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }

  const existingCartItem = await prisma.cartItem.findUnique({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId,
      },
    },
  });

  if (existingCartItem) {
    const totalNewQuantity = existingCartItem.quantity + quantity;

    if (totalNewQuantity > product.quantity)
      throw new ApiError(
        400,
        `Cannot add ${quantity} more units. Maximum stock reached for your cart (${product.quantity} available, ${existingCartItem.quantity} already in cart)`,
      );

    return await prisma.cartItem.update({
      where: {
        id: existingCartItem.id,
      },
      data: { quantity: totalNewQuantity, priceAtAddToCart: product.price },
      include: { product: true },
    });
  }

  return await prisma.cartItem.create({
    data: {
      cartId: cart.id,
      productId,
      quantity,
      priceAtAddToCart: product.price,
    },
    include: { product: true },
  });
};

export const removeFromCart = async (userId: string, productId: string) => {
  if (!productId) throw new ApiError(400, "Product ID is required");

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) throw new ApiError(404, "Product not found");

  const cart = await prisma.cart.findFirst({
    where: { userId: userId, status: "ACTIVE" },
  });
  if (!cart) throw new ApiError(404, "No active cart found");

  const deletedCartItem = await prisma.cartItem.delete({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId,
      },
    },
  });
  return deletedCartItem;
};

export const clearCart = async (userId: string) => {
  const cart = await prisma.cart.findFirst({
    where: { userId, status: "ACTIVE" },
  });

  if (!cart) throw new ApiError(404, "No active cart found");

  await prisma.cart.deleteMany({
    where: {
      id: cart.id,
    },
  });

  return { message: "Cart cleared" };
};

export const updateCartItem = async (
  userId: string,
  productId: string,
  quantity: number,
) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, quantity: true, price: true },
  });

  if (!product) throw new ApiError(404, "Product not found");

  if (quantity > product.quantity)
    throw new ApiError(
      400,
      `Cannot add ${quantity} more units. Only ${product.quantity} more units available in stock.)`,
    );

  const cart = await prisma.cart.findFirst({
    where: { userId: userId, status: "ACTIVE" },
  });

  if (!cart) throw new ApiError(404, "No active cart found");

  const existingCartItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  if (!existingCartItem)
    throw new ApiError(404, "Product with ID not found in cart");

  if (quantity <= 0) {
    return await prisma.cartItem.delete({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });
  }

  const updatedCartItem = await prisma.cartItem.update({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId,
      },
    },
    data: { quantity, priceAtAddToCart: product.price },
  });

  return updatedCartItem;
};
