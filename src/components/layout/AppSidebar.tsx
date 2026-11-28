import type React from "react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "../ui/sidebar";
import { CreditCard, FileText, LayoutDashboard, LogOut, Package, ShoppingCart, Users } from "lucide-react";
import { NavLink, useNavigate } from "react-router";
import logoUrl from "@/assets/logo.svg"
import { Button } from "../ui/button";
import toast from "react-hot-toast";
import { logout } from "@/api/auth";

const links = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/orders", icon: ShoppingCart, label: "Orders" },
  { to: "/invoices", icon: FileText, label: "Invoices" },
  { to: "/services", icon: Package, label: "Services" },
  { to: "/customers", icon: Users, label: "Customers" },
  { to: "/payments", icon: CreditCard, label: "Payments" },
];

function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    //tell the backend to revoke this refresh token, but log out locally either way
    if (refreshToken) {
      try {
        await logout(refreshToken);
      } catch {
        // ignore - still proceed with clearing the local session below
      }
    }

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    toast.success("Logged out successfully.");
    navigate("/login");
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="h-16 flex justify-center border-b">
        <div className="flex items-center gap-2 p-2">
          <img src={logoUrl} className="w-6 h-6 shrink-0" alt="logo" />
          {state === "expanded" && <span className="font-outfit font-bold whitespace-nowrap">KR Creations</span>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {
              links.map((link) => (
                <SidebarMenuItem key={link.to}>
                  <NavLink to={link.to} end>
                    {({ isActive }) => (
                      <SidebarMenuButton
                        // use our theme's primary color for the active link, instead of a hardcoded one
                        className="p-5 rounded-full hover:bg-muted data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                        isActive={isActive}
                        tooltip={link.label}>
                        <link.icon size={18} />
                        <span>{link.label}</span>
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
              ))
            }
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        {/* using the built in "destructive" style instead of a hardcoded red, so it stays consistent with the rest of the app */}
        <Button variant="destructive" className="flex items-center gap-2" onClick={handleLogout}>
          <LogOut size={18} />
          {state === "expanded" && <span className="whitespace-nowrap">Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar