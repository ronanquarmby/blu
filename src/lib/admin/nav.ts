export type AdminNavItem = {
  href: string;
  label: string;
  children?: { href: string; label: string }[];
};

export const adminNav: AdminNavItem[] = [
  { href: "/admin", label: "Home" },
  { href: "/admin/analytics", label: "Analytics" },
  {
    href: "/admin/orders",
    label: "Orders",
    children: [
      { href: "/admin/orders", label: "All orders" },
      { href: "/admin/orders/new", label: "Create order" },
      { href: "/admin/checkouts", label: "Abandoned checkouts" },
      { href: "/admin/invoices", label: "Invoices" },
    ],
  },
  {
    href: "/admin/products",
    label: "Products",
    children: [
      { href: "/admin/products", label: "All products" },
      { href: "/admin/products/new", label: "Add product" },
      { href: "/admin/collections", label: "Collections" },
      { href: "/admin/inventory", label: "Inventory" },
    ],
  },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/messages", label: "Messages" },
  {
    href: "/admin/discounts",
    label: "Discounts",
  },
  {
    href: "/admin/settings",
    label: "Settings",
    children: [
      { href: "/admin/settings", label: "General" },
      { href: "/admin/settings/shipping", label: "Shipping" },
      { href: "/admin/settings/integrations", label: "Integrations" },
      { href: "/admin/settings/company", label: "Company & invoices" },
    ],
  },
];
