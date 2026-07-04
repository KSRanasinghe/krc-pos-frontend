import { Outlet, useNavigate } from "react-router"
import SidebarLink from "./SidebarLink";
import { CreditCard, FileText, LayoutDashboard, LogOut, Package, ShoppingCart, Users } from "lucide-react";
import { Button } from "../ui/button";

const links = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/orders", icon: ShoppingCart, label: "Orders" },
  { to: "/invoices", icon: FileText, label: "Invoices" },
  { to: "/services", icon: Package, label: "Services" },
  { to: "/customers", icon: Users, label: "Customers" },
  { to: "/payments", icon: CreditCard, label: "Payments" },
];

function Layout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/login");
  }

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-gray-300 p-4 flex flex-col justify-between">
        <nav className="flex flex-col gap-2">
          {links.map((link) => (
            <SidebarLink key={link.to} to={link.to} icon={link.icon} label={link.label} />
          ))}
        </nav>
        <Button variant="outline" className="flex items-center gap-2" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </Button>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout