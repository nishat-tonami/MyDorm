export const mealPlanDays = [
    'saturday',
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
]

export const mealTypes = [
    {
        key: 'breakfast',
        label: 'Breakfast',
    },
    {
        key: 'lunch',
        label: 'Lunch',
    },
    {
        key: 'dinner',
        label: 'Dinner',
    },
]

export function createEmptyWeeklyPlan() {
    return Object.fromEntries(
        mealPlanDays.map((day) => [
            day,
            {
                breakfast: '',
                lunch: '',
                dinner: '',
            },
        ])
    )
}
