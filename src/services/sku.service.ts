import { SERVICES_URL } from "@config";
import { ISKU } from "@models";
import { axiosInstance } from "@plugins";

const calculateTotalPrice = async (items: { skuId: string; quantity: number }[]): Promise<number> => {
  let total = 0;

  for (const item of items) {
    const sku: ISKU = await axiosInstance.get(`${SERVICES_URL.PRODUCT}/sku/${item.skuId}`);

    if (!sku) {
      throw new Error(`SKU not found: ${item.skuId}`);
    }

    total += Number(sku.price) * item.quantity;
  }

  return parseFloat(total.toFixed(2));
};

export { calculateTotalPrice };
