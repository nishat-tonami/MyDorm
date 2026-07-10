import { Loader2 } from 'lucide-react'

export default function LoadingState() {
  return (
    <div className="min-h-[420px] flex items-center justify-center">
      <Loader2 className="animate-spin text-primary" size={34} />
    </div>
  )
}