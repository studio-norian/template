import { z } from "zod";
const order = z.object({
  id: z.string().min(1),
  quantity: z.number().int().positive(),
});
export type Orders = {
  list: (signal?: AbortSignal) => Promise<z.infer<typeof order>[]>;
};
export function httpOrders(endpoint: string): Orders {
  return {
    async list(signal) {
      const response = await fetch(endpoint, { signal });
      if (!response.ok) throw Error("HTTP " + response.status);
      return order.array().parse(await response.json());
    },
  };
}
