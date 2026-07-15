import {
    useEffect,
    useState,
} from 'react'
import {
    Loader2,
    XCircle,
} from 'lucide-react'

import Modal from '../../Modal.jsx'

export default function RejectRoomChangeModal({
    open,
    onClose,
    request,
    onReject,
    submitting,
}) {
    const [reason, setReason] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        if (!open) return

        setReason('')
        setError('')
    }, [open])

    const handleSubmit = (e) => {
        e.preventDefault()

        const trimmedReason = reason.trim()

        if (!trimmedReason) {
            setError('Rejection reason is required.')
            return
        }

        onReject(trimmedReason)
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Reject Room Change Request"
            maxWidth="max-w-xl"
        >
            {request && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >
                    <div className="flex items-start gap-4 rounded-2xl border border-red-100 bg-red-50 p-5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-red-600">
                            <XCircle size={21} />
                        </div>

                        <div>
                            <h3 className="font-black text-[#1a1a1a]">
                                {request.student_name}
                            </h3>

                            <p className="mt-1 text-sm text-[#666]">
                                {request.reg_number}
                            </p>

                            <p className="mt-2 text-sm leading-6 text-[#666]">
                                The student will receive the rejection
                                reason by email.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-semibold text-[#333]">
                            Rejection Reason
                        </label>

                        <textarea
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value)
                                setError('')
                            }}
                            rows={5}
                            placeholder="Explain why this room change request cannot be approved..."
                            className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-primary ${
                                error
                                    ? 'border-red-400'
                                    : 'border-primary/30'
                            }`}
                        />

                        {error && (
                            <p className="mt-1 text-sm text-red-600">
                                {error}
                            </p>
                        )}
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
                            disabled={submitting}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting && (
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            )}

                            Reject Request
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    )
}
