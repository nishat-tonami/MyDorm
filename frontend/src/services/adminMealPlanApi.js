import axiosInstance from '../api/axiosInstance'

export const adminMealPlanApi = {
    getMealPlans: () =>
        axiosInstance.get('/admin/meal-plans'),

    createMealPlan: (payload) =>
        axiosInstance.post('/admin/meal-plans', payload),

    updateMealPlan: (mealPlanId, payload) =>
        axiosInstance.put(
            `/admin/meal-plans/${mealPlanId}`,
            payload
        ),

    deleteMealPlan: (mealPlanId) =>
        axiosInstance.delete(
            `/admin/meal-plans/${mealPlanId}`
        ),
}
