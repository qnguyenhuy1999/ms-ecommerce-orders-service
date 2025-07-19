import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type DelegateWithCrud = {
  findMany: (...args: any[]) => any;
  findFirst: (...args: any[]) => any;
  findUnique: (...args: any[]) => any;
  create: (...args: any[]) => any;
  createMany: (...args: any[]) => any;
  update: (...args: any[]) => any;
  upsert: (...args: any[]) => any;
  delete: (...args: any[]) => any;
  deleteMany: (...args: any[]) => any;
  count: (...args: any[]) => any;
};

function prismaService<TDelegate extends DelegateWithCrud>(model: TDelegate) {
  return {
    getMany: async (args?: Parameters<TDelegate["findMany"]>[0]) => await model.findMany(args),
    getFirst: async (args: Parameters<TDelegate["findFirst"]>[0]) => await model.findFirst(args),
    getOne: async (args: Parameters<TDelegate["findUnique"]>[0]) => await model.findUnique(args),
    create: async (args: Parameters<TDelegate["create"]>[0]) => await model.create(args),
    createMany: async (args: Parameters<TDelegate["createMany"]>[0]) => await model.createMany(args),
    update: async (args: Parameters<TDelegate["update"]>[0]) => await model.update(args),
    upsert: async (args: Parameters<TDelegate["upsert"]>[0]) => await model.upsert(args),
    delete: async (args: Parameters<TDelegate["delete"]>[0]) => await model.delete(args),
    deleteMany: async (args: Parameters<TDelegate["deleteMany"]>[0]) => await model.deleteMany(args),
    paginate: async ({
      skip = 0,
      take = 10,
      where = {},
      orderBy = {},
      select,
    }: {
      skip?: number;
      take?: number;
      where?: any;
      orderBy?: any;
      select?: any;
    }) => {
      const [data, total] = await Promise.all([model.findMany({ skip, take, where, orderBy, select }), model.count({ where })]);
      return {
        data,
        total,
        page: Math.floor(skip / take) + 1,
        pageCount: Math.ceil(total / take),
      };
    },
  };
}

export { prisma, prismaService };
