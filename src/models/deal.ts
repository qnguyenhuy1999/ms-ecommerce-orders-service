import { ISKU } from "./sku";

interface IDeal {
  deal_price: number;
  description?: string;
  sku: ISKU;
}

export { IDeal };
