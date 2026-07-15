import { useState } from 'react'

import { adminApi } from '../services/adminApi'
import {
    showErrorToast,
    showSuccessToast,
} from '../utils/toast'

function getFilenameFromContentDisposition(headerValue) {
    if (!headerValue) return null

    const utf8Match = headerValue.match(
        /filename\*=UTF-8''([^;]+)/i
    )

    if (utf8Match?.[1]) {
        return decodeURIComponent(utf8Match[1])
    }

    const plainMatch = headerValue.match(
        /filename="?([^";]+)"?/i
    )

    return plainMatch?.[1] || null
}

export default function useBulkStudentEnrollment({
    onUploaded,
} = {}) {
    const [selectedFile, setSelectedFile] = useState(null)
    const [error, setError] = useState('')
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState(null)
    const [fileInputKey, setFileInputKey] = useState(0)
    const [downloadingTemplate, setDownloadingTemplate] =
        useState(false)

    const downloadTemplate = async () => {
        try {
            setDownloadingTemplate(true)

            const response =
                await adminApi.downloadStudentTemplate()

            const filename =
                getFilenameFromContentDisposition(
                    response.headers?.['content-disposition']
                ) || 'mydorm-student-template.xlsx'

            const blobUrl = window.URL.createObjectURL(
                response.data
            )
            const link = document.createElement('a')

            link.href = blobUrl
            link.download = filename

            document.body.appendChild(link)
            link.click()
            link.remove()

            window.URL.revokeObjectURL(blobUrl)

            showSuccessToast(
                'Excel template downloaded successfully.'
            )
        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                    'Failed to download the Excel template.'
            )
        } finally {
            setDownloadingTemplate(false)
        }
    }

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] || null

        setResult(null)
        setError('')

        if (!file) {
            setSelectedFile(null)
            return
        }

        if (!file.name.toLowerCase().endsWith('.xlsx')) {
            setSelectedFile(null)
            setError('Only .xlsx Excel files are accepted.')
            setFileInputKey((previous) => previous + 1)
            return
        }

        setSelectedFile(file)
    }

    const clearFile = () => {
        setSelectedFile(null)
        setError('')
        setResult(null)
        setFileInputKey((previous) => previous + 1)
    }

    const uploadStudents = async () => {
        if (uploading) return

        if (!selectedFile) {
            setError(
                'Select an .xlsx file before uploading.'
            )
            return
        }

        const formData = new FormData()
        formData.append('file', selectedFile)

        try {
            setUploading(true)
            setError('')

            const response =
                await adminApi.uploadStudentsBulk(formData)

            const { summary } = response.data || {}

            setResult(summary || null)

            showSuccessToast(
                response.data?.message ||
                    'Bulk enrollment completed successfully.'
            )

            await onUploaded?.()

            if (summary && summary.skipped === 0) {
                setSelectedFile(null)
                setFileInputKey((previous) => previous + 1)
            }
        } catch (err) {
            const message =
                err.response?.data?.message ||
                'Failed to upload students.'

            setError(message)
            showErrorToast(message)
        } finally {
            setUploading(false)
        }
    }

    return {
        selectedFile,
        error,
        uploading,
        result,
        fileInputKey,
        downloadingTemplate,

        downloadTemplate,
        handleFileChange,
        clearFile,
        uploadStudents,
    }
}
