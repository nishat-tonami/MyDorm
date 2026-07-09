export default function EmptyState({ text }) {
  return (
    <div className="bg-[#fdfafa] border border-dashed border-[#eadada] rounded-2xl p-8 text-center">
      <p className="text-sm text-[#777]">{text}</p>
    </div>
  )
}