export const queryKeys = {
  items: {
    all: ["items"] as const,
    list: () => [...queryKeys.items.all, "list"] as const,
  },
};
