const sampleItems = [
  {
    id: "ui-audit-item-1",
    title: "Quarterly planning checklist for the desktop workspace",
    description:
      "A longer sample description that checks wrapping, list truncation and detail layout with realistic product copy.",
  },
  {
    id: "ui-audit-item-2",
    title: "Groceries",
    description: "Milk, bread and coffee",
  },
];
const content = (copy) => [
  {
    name: "items-empty",
    path: "/items",
    setup: async (page) => {
      await page
        .getByRole("heading", { name: copy.title, exact: true })
        .waitFor();
      await page.getByText(copy.emptyTitle, { exact: true }).waitFor();
    },
    seed: { key: "items", value: { state: { items: [] }, version: 1 } },
  },
  {
    name: "items-populated",
    path: "/items",
    setup: async (page) => {
      await page
        .getByRole("heading", { name: copy.title, exact: true })
        .waitFor();
      await page.getByRole("button", { name: /Groceries/ }).waitFor();
    },
    seed: {
      key: "items",
      value: { state: { items: sampleItems }, version: 1 },
    },
  },
  {
    name: "items-create",
    path: "/items",
    setup: async (page) => {
      await page
        .getByRole("button", { name: copy.new, exact: true })
        .first()
        .click();
      await page
        .getByRole("button", { name: copy.form.submitCreate, exact: true })
        .waitFor();
    },
    seed: {
      key: "items",
      value: { state: { items: sampleItems }, version: 1 },
    },
  },
];

export default content;
