import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 p-5 border rounded-2xl bg-card">
      {/* little colored circle behind the icon, just so the card isn't only text */}
      <div className="flex items-center justify-center w-11 h-11 rounded-full bg-primary/10 text-primary shrink-0">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm text-muted-foreground pb-1">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  )
}

export default StatCard
