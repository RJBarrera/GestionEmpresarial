import {
  ChartNoAxesCombined,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShoppingCart,
  Settings,
  UserRoundCheck,
  Users,
} from "lucide-react";

export const navigationLinks = [
  { to: "/", name: "Pantalla Principal", icon: LayoutDashboard, adminOnly: true },
  { to: "/inventario", name: "Inventario", icon: Package, adminOnly: true },
  { to: "/clientes", name: "Clientes", icon: Users },
  { to: "/vendedores", name: "Vendedores", icon: UserRoundCheck },
  { to: "/ventas", name: "Ventas", icon: ShoppingCart },
  { to: "/gastos", name: "Gastos", icon: ReceiptText, adminOnly: true },
  { to: "/reportes", name: "Reportes", icon: ChartNoAxesCombined, adminOnly: true },
  { to: "/usuarios", name: "Usuarios", icon: Settings, adminOnly: true },
];
