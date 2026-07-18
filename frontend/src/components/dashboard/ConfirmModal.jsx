import Modal from "./Modal.jsx"

const ConfirmModal = ({
    open,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    loading = false,
    danger = false,
    zIndex = "z-50",
}) => {
    return (
        <Modal
            open={open}
            onClose={
                loading ? () => {} : onClose
            }
            title={title}
            maxWidth="max-w-lg"
            zIndex={zIndex}
        >
            <div className="space-y-6">
                <p className="text-sm leading-6 text-gray-600">
                    {message}
                </p>

                <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-300 px-5 py-2.5 font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-5 py-2.5 font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            danger
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-primary hover:bg-primary-hover"
                        }`}
                    >
                        {loading
                            ? "Please wait..."
                            : confirmText}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default ConfirmModal