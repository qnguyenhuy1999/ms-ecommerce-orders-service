import { IDeal } from "./deal";
import { IInventory } from "./inventory";
import { IProduct } from "./product";

import { Decimal } from "@prisma/client/runtime/library";

interface ISKUImage {
  imageId: string;
  imageUrl: string;
  isPrimary: boolean;
  sku: ISKU;
}

interface ISKU {
  skuId: string;
  skuCode: string;
  price: Decimal;
  inventory?: IInventory[];
  product?: IProduct;
  images?: ISKUImage[];
  deals?: IDeal[];
}

export { ISKU, ISKUImage };
