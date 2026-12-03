import {
  ChartNoAxesCombined,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShoppingCart,
  UserRoundCheck,
  Users,
} from "lucide-react";

export const navigationLinks = [
  { to: "/", name: "Pantalla Principal", icon: LayoutDashboard },
  { to: "/inventario", name: "Inventario", icon: Package },
  { to: "/clientes", name: "Clientes", icon: Users },
  { to: "/vendedores", name: "Vendedores", icon: UserRoundCheck },
  { to: "/ventas", name: "Ventas", icon: ShoppingCart },
  { to: "/gastos", name: "Gastos", icon: ReceiptText },
  { to: "/reportes", name: "Reportes", icon: ChartNoAxesCombined },
];
