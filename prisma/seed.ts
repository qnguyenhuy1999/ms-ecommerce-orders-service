import { SERVICES_URL } from "@config";
import { orderAddressRepository, orderHistoryRepository, orderItemRepository, orderRepository, transactionRepository } from "@db-action";
import { ISKU } from "@models";
import { axiosInstance } from "@plugins";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create mock address
  const skus: ISKU[] = await axiosInstance.get(`${SERVICES_URL.PRODUCT}/sku`);
  const sku: ISKU | null = skus.length > 0 ? skus[0] : null;

  if (sku === null) {
    console.error("No SKUs found to seed order items.");
    return;
  }

  const address = await orderAddressRepository.create({
    data: {
      fullName: "Jane Doe",
      phone: "1234567890",
      street: "123 Main St",
      ward: "Ward 1",
      district: "District A",
      city: "Cityville",
      country: "Countryland",
      postalCode: "12345",
    },
  });

  // Create order
  const order = await orderRepository.create({
    data: {
      userId: "user-123",
      status: "pending",
      totalAmount: 99.99,
      shippingFee: 5.0,
      paymentMethod: "stripe",
      paymentStatus: "unpaid",
      shippingStatus: "unshipped",
      addressId: address.addressId,
    },
  });

  // Add items
  await orderItemRepository.createMany({
    data: [
      {
        orderId: order.orderId,
        skuId: sku.skuId,
        quantity: 2,
        price: sku.price,
      },
      {
        orderId: order.orderId,
        skuId: sku.skuId,
        quantity: 1,
        price: sku.price,
      },
    ],
  });

  // Add history
  await orderHistoryRepository.create({
    data: {
      orderId: order.orderId,
      status: "pending",
      note: "Order created by seed script",
    },
  });

  // Add transaction (pending)
  await transactionRepository.create({
    data: {
      orderId: order.orderId,
      amount: 99.99,
      paymentMethod: "stripe",
      status: "pending",
      transactionRef: "stripe_mock_intent_id",
    },
  });

  console.log(`Seeded order ${order.orderId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
