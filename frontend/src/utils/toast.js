import toast from 'react-hot-toast'

const baseStyle = {
    background: '#CC3D4B',
    color: '#fff',
    borderRadius: '12px',
    padding: '14px 16px',
    fontSize: '14px',
    fontWeight: '500',
}

const iconTheme = {
    primary: '#fff',
    secondary: '#CC3D4B',
}

export const showSuccessToast = (message, duration = 4000) => {
    toast.success(message, {
        duration,
        style: baseStyle,
        iconTheme,
    })
}

export const showErrorToast = (message, duration = 4000) => {
    toast.error(message, {
        duration,
        style: baseStyle,
        iconTheme,
    })
}

export const showLoadingToast = (message = 'Please wait...') => {
    return toast.loading(message, {
        style: baseStyle,
    })
}

export const dismissToast = (toastId) => {
    toast.dismiss(toastId)
}