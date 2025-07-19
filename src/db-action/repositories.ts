import { prisma, prismaService } from "./base-action";

const orderRepository = prismaService(prisma.orders);
const orderItemRepository = prismaService(prisma.orderItems);
const transactionRepository = prismaService(prisma.transactions);
const orderHistoryRepository = prismaService(prisma.orderHistory);
const orderAddressRepository = prismaService(prisma.orderAddress);

export { orderAddressRepository, orderHistoryRepository, orderItemRepository, orderRepository, transactionRepository };
