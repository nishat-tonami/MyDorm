import {
    useEffect,
    useState,
} from 'react'
import { Loader2 } from 'lucide-react'

import Modal from '../../Modal.jsx'

const initialForm = {
    title: '',
    content: '',
}

export default function NoticeFormModal({
    open,
    onClose,
    notice,
    onSubmit,
    saving,
}) {
    const [form, setForm] = useState(initialForm)
    const [errors, setErrors] = useState({})

    const isEditing = Boolean(notice)

    useEffect(() => {
        if (!open) return

        setForm(
            notice
                ? {
                    title: notice.title || '',
                    content: notice.content || '',
                }
                : initialForm
        )

        setErrors({})
    }, [open, notice])

    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }))

        setErrors((previous) => ({
            ...previous,
            [name]: undefined,
            form: undefined,
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const values = {
            title: form.title.trim(),
            content: form.content.trim(),
        }

        const nextErrors = {}

        if(!values.title) {
            nextErrors.title =
                'Notice title is required.'
        }

        if(!values.content) {
            nextErrors.content =
                'Notice content is required.'
        }

        if(Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors)
            return
        }

        const saved = await onSubmit(values)

        if (!saved) {
            setErrors({
                form:
                    isEditing
                        ? 'Failed to update notice.'
                        : 'Failed to create notice.',
            })
        }
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={
                isEditing
                    ? 'Edit Notice'
                    : 'Create Notice'
            }
            maxWidth="max-w-2xl"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                <div>
                    <label
                        htmlFor="notice-title"
                        className="mb-1.5 block text-sm font-semibold text-[#333]"
                    >
                        Notice Title
                    </label>

                    <input
                        id="notice-title"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="Enter a clear notice title"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-primary ${
                            errors.title
                                ? 'border-red-400'
                                : 'border-primary/30'
                        }`}
                    />

                    {errors.title && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.title}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="notice-content"
                        className="mb-1.5 block text-sm font-semibold text-[#333]"
                    >
                        Notice Content
                    </label>

                    <textarea
                        id="notice-content"
                        name="content"
                        value={form.content}
                        onChange={handleChange}
                        rows={8}
                        placeholder="Write the full notice here..."
                        className={`w-full resize-none rounded-xl border px-4 py-3 text-sm leading-6 outline-none transition focus:border-primary ${
                            errors.content
                                ? 'border-red-400'
                                : 'border-primary/30'
                        }`}
                    />

                    {errors.content && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.content}
                        </p>
                    )}
                </div>

                {!isEditing && (
                    <div className="rounded-xl border border-[#f0eaea] bg-[#fdfafa] px-4 py-3 text-sm leading-6 text-[#666]">
                        Publishing a new notice will email it
                        to all active student accounts.
                    </div>
                )}

                {errors.form && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {errors.form}
                    </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-[#f0eaea] pt-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-xl border border-[#eadada] px-5 py-2.5 text-sm font-semibold text-[#555] transition hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving && (
                            <Loader2
                                size={16}
                                className="animate-spin"
                            />
                        )}

                        {saving
                            ? isEditing
                                ? 'Saving...'
                                : 'Publishing...'
                            : isEditing
                                ? 'Save Changes'
                                : 'Publish Notice'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
