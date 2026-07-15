export default function StatusBadge({ status }) {
  const styles = {
    // Applications
    pending: "bg-yellow-50 text-yellow-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
    allocated: "bg-blue-50 text-blue-700",
    waitlisted: "bg-purple-50 text-purple-700",

    // Complaints
    in_progress: "bg-blue-50 text-blue-700",
    resolved: "bg-green-50 text-green-700",

    // Allocations
    active: "bg-green-50 text-green-700",
    inactive: "bg-gray-50 text-gray-700",
    maintenance: "bg-orange-50 text-orange-700",

    // Beds
    available: "bg-green-50 text-green-700",
    occupied: "bg-red-50 text-red-700",
    maintenance: "bg-orange-50 text-orange-700",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold capitalize ${
        styles[status] || 'bg-gray-50 text-gray-700'
      }`}
    >
      {status?.replaceAll("_", " ") || "N/A"}
    </span>
  )
}