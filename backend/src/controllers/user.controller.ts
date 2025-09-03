import { Request, Response, NextFunction } from 'express';
import Employee from '../models/Employee.model';
import { successResponse, errorResponse } from '../utils/response';
import { logger } from '../utils/logger';

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.params.id;
        const employee = await Employee.findById(userId).select('-password');

        if (!employee) {
            errorResponse(res, null, 'Employee not found', 404);
            return;
        }

        successResponse(res, {
             user: {
                id: employee._id,
                name: employee.name,
                email: employee.email,
                phone: employee.phone,
                role: employee.role,
             }
        }, 'User profile fetched successfully');
    } catch (error) {
        logger.error(`Get user profile error: ${error}`);
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
export const updateUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.params.id;
        const { name, phone } = req.body;

        const employee = await Employee.findById(userId);

        if (!employee) {
            errorResponse(res, null, 'Employee not found', 404);
            return;
        }

        employee.name = name || employee.name;
        employee.phone = phone || employee.phone;

        const updatedEmployee = await employee.save();

        logger.info(`User profile updated: ${employee.email}`);
        successResponse(res, {
            user: {
                id: updatedEmployee._id,
                name: updatedEmployee.name,
                email: updatedEmployee.email,
                phone: updatedEmployee.phone,
                role: updatedEmployee.role,
            }
        }, 'Profile updated successfully');
    } catch (error) {
        logger.error(`Update user profile error: ${error}`);
        next(error);
    }
};
