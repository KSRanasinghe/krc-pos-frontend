import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { SidebarMenuButton } from "../ui/sidebar";

interface SidebarLinkProps {
  to: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
}

function SidebarLink({ to, label, icon: Icon, isActive }: SidebarLinkProps) {
  return (
    <SidebarMenuButton className="p-6" isActive={isActive}>
      <Icon size={18} />
      <Link to={to}>{label}</Link>
    </SidebarMenuButton>
  )
}

export default SidebarLink