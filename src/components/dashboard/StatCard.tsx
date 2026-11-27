import type { LucideIcon } from "lucide-react";

type StatCardAccent = "emerald" | "teal" | "amber" | "rose";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  //which color this card uses - just so the 4 cards aren't all identical
  accent?: StatCardAccent;
}

//writing these classes out fully (not building them from a string) so tailwind can actually find them
const accentStyles: Record<StatCardAccent, { badge: string; glow: string }> = {
  emerald: { badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", glow: "bg-emerald-400/25" },
  teal: { badge: "bg-teal-500/10 text-teal-600 dark:text-teal-400", glow: "bg-teal-400/25" },
  amber: { badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400", glow: "bg-amber-400/25" },
  rose: { badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400", glow: "bg-rose-400/25" },
};

function StatCard({ label, value, icon: Icon, accent = "emerald" }: StatCardProps) {
  const styles = accentStyles[accent];

  return (
    <div className="group relative overflow-hidden rounded-2xl border bg-card p-5 transition-shadow hover:shadow-md">
      {/* soft blurry glow tucked in the corner, just for a bit of depth - same trick as the login page background */}
      <div className={`absolute -top-8 -right-8 h-24 w-24 rounded-full blur-2xl transition-transform duration-300 group-hover:scale-125 ${styles.glow}`}></div>

      <div className="relative flex items-center gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${styles.badge}`}>
          <Icon size={20} />
        </div>
        <div>
          <p className="pb-1 text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default StatCard
