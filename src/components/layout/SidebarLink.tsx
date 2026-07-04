import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";

interface SidebarLinkProps {
  to: string;
  label: string;
  icon: LucideIcon;
}

function SidebarLink({ to, label, icon: Icon, }: SidebarLinkProps) {
  return (
    <Link to={to} className="flex items-center gap-2 p-2 rounded hover:bg-gray-200">
      <Icon size={18} />
      {label}
    </Link>
  )
}

export default SidebarLink