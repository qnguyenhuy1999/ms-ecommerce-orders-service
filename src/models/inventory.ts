import { ISKU } from "./sku";

interface IInventory {
  inventoryId: string;
  skuId: string;
  sku: ISKU;
  quantity: number;
  reserved: number;
}

export { IInventory };
