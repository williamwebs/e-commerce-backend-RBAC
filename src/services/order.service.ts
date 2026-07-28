import { prisma } from "../lib/prisma.js";
import { UserRole } from "../types/index.js";
import { ApiError } from "../utils/apiError.js";
import { CreateOrderInput } from "../validators/order.validator.js";

export const createOrder = async (userId: string, input: CreateOrderInput) => {
  // retrieve the users cart
  const cart = await prisma.cart.findFirst({
    where: { userId, status: "ACTIVE" },
    include: {
      cartItem: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              price: true,
              quantity: true,
            },
          },
        },
      },
    },
  });

  if (!cart || cart.cartItem.length === 0)
    throw new ApiError(400, "Cannot place an order with an empty cart");

  let totalPrice = 0;

  for (const item of cart.cartItem) {
    if (item.product.quantity < item.quantity)
      throw new ApiError(
        400,
        `Insufficient stock for "${item.product.name}". Requested: ${item.quantity}, Available: ${item.product.quantity}`,
      );
    totalPrice += Number(item.product.price) * item.quantity;
  }

  const order = await prisma.$transaction(async (tx) => {
    for (const item of cart.cartItem) {
      const result = await tx.product.updateMany({
        where: {
          id: item.productId,
          quantity: { gte: item.quantity },
        },
        data: {
          quantity: {
            decrement: item.quantity,
          },
        },
      });

      if (result.count === 0)
        throw new ApiError(
          409,
          `Insufficient stock for "${item.product.name}" — it may have just sold out.`,
        );
    }

    const newOrder = await tx.order.create({
      data: {
        userId,
        status: "PENDING_PAYMENT",
        deliveryAddress: input.deliveryAddress,
        totalAmount: totalPrice,
        order: {
          create: cart.cartItem.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            productSku: item.product.sku,
            quantity: item.quantity,
            priceAtPurchase: item.product.price,
          })),
        },
      },
      include: {
        order: {
          include: {
            product: true,
          },
        },
      },
    });

    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return newOrder;
  });

  return order;
};

export const getUserOrders = async (userId: string) => {
  const orders = await prisma.order.findMany({
    where: {
      userId,
    },
    include: {
      order: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return orders;
};

export const getOrderById = async (
  orderId: string,
  requestingUser: { id: string; role: UserRole },
) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      order: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (requestingUser.role === "ADMIN") return order;

  if (requestingUser.role === "BUYER") {
    if (requestingUser.id !== order.userId)
      throw new ApiError(403, "You do not have permission to view this order");

    return order;
  }

  if (requestingUser.role === "SELLER") {
    const myOrder = order.order.filter(
      (item) => item.product?.sellerId === requestingUser.id,
    );
    if (myOrder.length === 0)
      throw new ApiError(403, "You do not have permission to view this order");

    return { ...order, order: myOrder };
  }

  throw new ApiError(403, "You do not have permission to view this order");
};

export const getSellerOrders = async (sellerId: string) => {
  const orderItems = await prisma.orderItem.findMany({
    where: { product: { sellerId } },
    include: {
      order: {
        select: {
          id: true,
          status: true,
          deliveryAddress: true,
          createdAt: true,
        },
      },
      product: { select: { id: true, name: true, imageUrl: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return orderItems
};
