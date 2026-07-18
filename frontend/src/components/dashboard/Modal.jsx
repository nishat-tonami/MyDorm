import { useEffect } from "react"
import { X } from "lucide-react"

const Modal = ({
    open,
    onClose,
    title,
    children,
    maxWidth = "max-w-2xl",
    zIndex = "z-50",
}) => {
    useEffect(() => {
        if (!open) return

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose()
            }
        }

        window.addEventListener(
            "keydown",
            handleKeyDown
        )

        return () =>
            window.removeEventListener(
                "keydown",
                handleKeyDown
            )
    }, [open, onClose])

    if (!open) return null

    return (
        <div
            className={`fixed inset-0 ${zIndex} flex items-center justify-center bg-black/40 p-6`}
            onClick={onClose}
        >
            <div
                className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl`}
                onClick={(event) =>
                    event.stopPropagation()
                }
            >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
                    <h2 className="text-xl font-semibold">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    )
}

export default Modal