interface StatCardProps {
  label: string;
  value: string | number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="p-4 border rounded-lg">
      <p className="text-sm text-gray-500 pb-2">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}

export default StatCard