import {
    useEffect,
    useState,
} from 'react'
import { Loader2 } from 'lucide-react'

import {
    createEmptyWeeklyPlan,
    mealPlanDays,
    mealTypes,
} from '../../../../constants/adminMealPlans'
import Modal from '../../Modal.jsx'
import MealPlanDayEditor from './MealPlanDayEditor.jsx'

function normalizePlan(plan) {
    const emptyPlan = createEmptyWeeklyPlan()

    if (!plan || typeof plan !== 'object') {
        return emptyPlan
    }

    return Object.fromEntries(
        mealPlanDays.map((day) => [
            day,
            {
                breakfast:
                    plan?.[day]?.breakfast || '',
                lunch:
                    plan?.[day]?.lunch || '',
                dinner:
                    plan?.[day]?.dinner || '',
            },
        ])
    )
}

function validatePlan(weekLabel, plan) {
    const errors = {
        days: {},
    }

    if (!weekLabel.trim()) {
        errors.week_label =
            'Week label is required.'
    }

    mealPlanDays.forEach((day) => {
        mealTypes.forEach(({ key, label }) => {
            if (!plan[day][key].trim()) {
                errors.days[day] = {
                    ...errors.days[day],
                    [key]: `${label} is required.`,
                }
            }
        })
    })

    if (Object.keys(errors.days).length === 0) {
        delete errors.days
    }

    return errors
}

export default function MealPlanFormModal({
    open,
    onClose,
    mealPlan,
    onSubmit,
    saving,
}) {
    const [weekLabel, setWeekLabel] = useState('')
    const [plan, setPlan] = useState(
        createEmptyWeeklyPlan()
    )
    const [errors, setErrors] = useState({})

    const isEditing = Boolean(mealPlan)

    useEffect(() => {
        if (!open) return

        setWeekLabel(mealPlan?.week_label || '')
        setPlan(normalizePlan(mealPlan?.plan))
        setErrors({})
    }, [open, mealPlan])

    const handleMealChange = (
        day,
        mealType,
        value
    ) => {
        setPlan((previous) => ({
            ...previous,
            [day]: {
                ...previous[day],
                [mealType]: value,
            },
        }))

        setErrors((previous) => {
            const nextErrors = {
                ...previous,
                form: undefined,
            }

            if (nextErrors.days?.[day]) {
                nextErrors.days = {
                    ...nextErrors.days,
                    [day]: {
                        ...nextErrors.days[day],
                        [mealType]: undefined,
                    },
                }
            }

            return nextErrors
        })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const trimmedPlan = Object.fromEntries(
            mealPlanDays.map((day) => [
                day,
                Object.fromEntries(
                    mealTypes.map(({ key }) => [
                        key,
                        plan[day][key].trim(),
                    ])
                ),
            ])
        )

        const validationErrors = validatePlan(
            weekLabel,
            trimmedPlan
        )

        if (
            Object.keys(validationErrors).length > 0
        ) {
            setErrors(validationErrors)
            return
        }

        const saved = await onSubmit({
            week_label: weekLabel.trim(),
            plan: trimmedPlan,
        })

        if (!saved) {
            setErrors({
                form:
                    isEditing
                        ? 'Failed to update meal plan.'
                        : 'Failed to create meal plan.',
            })
        }
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={
                isEditing
                    ? 'Edit Meal Plan'
                    : 'Create Meal Plan'
            }
            maxWidth="max-w-6xl"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <div>
                    <label
                        htmlFor="week-label"
                        className="mb-1.5 block text-sm font-semibold text-[#333]"
                    >
                        Week Label
                    </label>

                    <input
                        id="week-label"
                        value={weekLabel}
                        onChange={(event) => {
                            setWeekLabel(
                                event.target.value
                            )
                            setErrors((previous) => ({
                                ...previous,
                                week_label: undefined,
                                form: undefined,
                            }))
                        }}
                        placeholder="Example: 20 July - 26 July 2026"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-primary ${
                            errors.week_label
                                ? 'border-red-400'
                                : 'border-primary/30'
                        }`}
                    />

                    {errors.week_label && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.week_label}
                        </p>
                    )}
                </div>

                <div className="max-h-[58vh] overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {mealPlanDays.map((day) => (
                            <MealPlanDayEditor
                                key={day}
                                day={day}
                                meals={plan[day]}
                                errors={
                                    errors.days?.[day]
                                }
                                onChange={
                                    handleMealChange
                                }
                            />
                        ))}
                    </div>
                </div>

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
                            ? 'Saving...'
                            : isEditing
                                ? 'Save Changes'
                                : 'Publish Meal Plan'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
