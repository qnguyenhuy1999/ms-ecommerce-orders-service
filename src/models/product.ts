import { ISKU } from "./sku";

interface IProduct {
  name: string;
  description?: string | null;
  categoryId: string | null;
  skus?: ISKU[];
}

export { IProduct };
