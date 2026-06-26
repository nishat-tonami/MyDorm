import pool from '../config/db.js';
import bcrypt from 'bcrypt';

export const createMealPlan = async (req, res) => {
    try {
        const adminId = req.user.id;
        const { week_label, plan } = req.body;

        if (!week_label || !plan) {
            return res.status(400).json({
                message: 'week_label and plan are required'
            });
        }

        const [result] = await pool.query(
            `
            INSERT INTO meal_plans
            (admin_id, week_label, plan)
            VALUES (?, ?, ?)
            `,
            [
                adminId,
                week_label,
                JSON.stringify(plan)
            ]
        );

        res.status(201).json({
            message: 'Meal plan created successfully',
            mealPlanId: result.insertId
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const getMealPlans = async (req, res) => {
    try {
        const [mealPlans] = await pool.query(`
            SELECT
                mp.id,
                mp.week_label,
                mp.plan,
                mp.created_at,
                u.name AS admin_name
            FROM meal_plans mp
            JOIN users u
                ON mp.admin_id = u.id
            ORDER BY mp.created_at DESC
        `);

        const formattedMealPlans = mealPlans.map(plan => ({
            ...plan,
            plan:
                typeof plan.plan === 'string'
                    ? JSON.parse(plan.plan)
                    : plan.plan
        }));

        res.status(200).json(formattedMealPlans);

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const updateMealPlan = async (req, res) => {
    try {
        const { id } = req.params;
        const { week_label, plan } = req.body;

        if (!week_label || !plan) {
            return res.status(400).json({
                message: 'week_label and plan are required'
            });
        }

        const [mealPlans] = await pool.query(
            `
            SELECT id
            FROM meal_plans
            WHERE id = ?
            `,
            [id]
        );

        if (mealPlans.length === 0) {
            return res.status(404).json({
                message: 'Meal plan not found'
            });
        }

        await pool.query(
            `
            UPDATE meal_plans
            SET week_label = ?,
                plan = ?
            WHERE id = ?
            `,
            [
                week_label,
                JSON.stringify(plan),
                id
            ]
        );

        res.status(200).json({
            message: 'Meal plan updated successfully'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};

export const deleteMealPlan = async (req, res) => {
    try {
        const { id } = req.params;

        const [mealPlans] = await pool.query(
            `
            SELECT id
            FROM meal_plans
            WHERE id = ?
            `,
            [id]
        );

        if (mealPlans.length === 0) {
            return res.status(404).json({
                message: 'Meal plan not found'
            });
        }

        await pool.query(
            `
            DELETE FROM meal_plans
            WHERE id = ?
            `,
            [id]
        );

        res.status(200).json({
            message: 'Meal plan deleted successfully'
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server error',
            error: err.message
        });
    }
};