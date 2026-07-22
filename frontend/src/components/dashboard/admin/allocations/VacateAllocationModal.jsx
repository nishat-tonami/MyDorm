import { useState } from 'react'
import { Loader2 } from 'lucide-react'

import Modal from '../../Modal.jsx'

export default function VacateAllocationModal({
  open,
  onClose,
  allocation,
  onVacate,
  submitting,
}) {
  const [reason, setReason] = useState('')

  const trimmedReason = reason.trim()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!trimmedReason) return
    onVacate(trimmedReason)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Vacate Allocation"
      maxWidth="max-w-xl"
    >
      {allocation && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-2xl border border-[#f0eaea] bg-[#fdfafa] p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#999]">
              Student and current seat
            </p>
            <h3 className="mt-1 text-lg font-black text-[#1a1a1a]">
              {allocation.name}
            </h3>
            <p className="mt-1 text-sm text-[#666]">
              {allocation.reg_number}
            </p>
            <p className="mt-3 text-sm text-[#555]">
              <span className="font-bold">
                {allocation.building_name}, {allocation.block_name}, Room{' '}
                {allocation.room_number}, Bed {allocation.bed_number}
              </span>
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-[#333]">
              Vacate reason <span className="text-red-600">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={1000}
              rows={5}
              placeholder="Explain why this allocation is being vacated."
              className="w-full resize-none rounded-xl border border-[#eadada] px-4 py-3 text-sm outline-none transition focus:border-primary"
            />
            <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#888]">
              <span>The student will be allowed to submit a new application.</span>
              <span>{reason.length}/1000</span>
            </div>
          </div>

          <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700">
            The current bed will become available and this allocation will be kept in history with the reason above.
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#f0eaea] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-[#eadada] px-5 py-2.5 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !trimmedReason}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              Vacate Allocation
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
