import { useState } from 'react'

import {
    initialStudentForm,
    requiredStudentFields,
} from '../constants/adminStudents'
import { adminApi } from '../services/adminApi'
import {
    showErrorToast,
    showSuccessToast,
} from '../utils/toast'

function validateStudentForm(values) {
    const errors = {}

    Object.entries(requiredStudentFields).forEach(
        ([field, label]) => {
            if (!values[field]) {
                errors[field] = `${label} is required.`
            }
        }
    )

    if (
        values.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
    ) {
        errors.email = 'Enter a valid email address.'
    }

    return errors
}

export default function useSingleStudentEnrollment({
    onCreated,
} = {}) {
    const [form, setForm] = useState(initialStudentForm)
    const [errors, setErrors] = useState({})
    const [submitting, setSubmitting] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target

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

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (submitting) return

        const values = Object.fromEntries(
            Object.entries(form).map(
                ([key, value]) => [key, value.trim()]
            )
        )

        const validationErrors = validateStudentForm(values)

        setErrors(validationErrors)

        if (Object.keys(validationErrors).length > 0) {
            return
        }

        try {
            setSubmitting(true)

            const response = await adminApi.createStudent(values)

            showSuccessToast(
                response.data?.message ||
                    'Student account created successfully.'
            )

            setForm(initialStudentForm)
            setErrors({})

            await onCreated?.()
        } catch (err) {
            const message =
                err.response?.data?.message ||
                'Failed to create student account.'

            setErrors((previous) => ({
                ...previous,
                form: message,
            }))

            showErrorToast(message)
        } finally {
            setSubmitting(false)
        }
    }

    return {
        form,
        errors,
        submitting,
        handleChange,
        handleSubmit,
    }
}
