// controllers/task.controller.ts
import { Request, Response } from 'express';
import z from 'zod';
import Task from '../models/Task.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import { taskSchema } from 'src/validators/schemas';

const updateTaskSchema = z.object({
  assignedTo: z.string().min(1, 'Assigned user ID is required').optional(),
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(['open', 'in-progress', 'completed']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

export const createTask = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const data = taskSchema.parse(req.body);
    const task = new Task({
      ...data,
      tenantId,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      customer: data.customer ? data.customer : undefined,
    });
    await task.save();

    logger.info(`Task created: ${data.title} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: task._id,
        assignedTo: task.assignedTo,
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        status: task.status,
        priority: task.priority,
        customer: task.customer,
      },
      'Task created successfully',
      201
    );
  } catch (error) {
    logger.error(`Create task error: ${error}`);
    return errorResponse(res, error, 'Failed to create task', 400);
  }
};

export const getTasks = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    // console.log("Querying tasks for tenantId", tenantId);
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const tasks = await Task.find({ tenantId }).populate('assignedTo customer');
    // const tasks = await Task.find({}).populate('assignedTo customer'); // Temporarily find all tasks

    logger.info(`Fetched tasks for tenant ${tenantId}`);
    return successResponse(res, tasks, 'Tasks fetched successfully');
  } catch (error) {
    logger.error(`Get tasks error: ${error}`);
    return errorResponse(res, error, 'Failed to fetch tasks', 500);
  }
};

export const updateTask = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const taskId = req.params.taskId;
    const data = updateTaskSchema.parse(req.body);
    if (data.dueDate) data.dueDate = new Date(data.dueDate).toISOString();

    const updatedTask = await Task.findOneAndUpdate(
      { _id: taskId, tenantId },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('assignedTo');

    if (!updatedTask) {
      return errorResponse(res, null, 'Task not found', 404);
    }

    logger.info(`Task updated: ${updatedTask.title} for tenant ${tenantId}`);
    return successResponse(
      res,
      {
        id: updatedTask._id,
        assignedTo: updatedTask.assignedTo,
        title: updatedTask.title,
        description: updatedTask.description,
        dueDate: updatedTask.dueDate,
        status: updatedTask.status,
        priority: updatedTask.priority,
      },
      'Task updated successfully'
    );
  } catch (error) {
    logger.error(`Update task error: ${error}`);
    return errorResponse(res, error, 'Failed to update task', 400);
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      return errorResponse(res, null, 'Tenant not found', 401);
    }

    const taskId = req.params.taskId;
    const task = await Task.findOneAndDelete({ _id: taskId, tenantId });

    if (!task) {
      return errorResponse(res, null, 'Task not found', 404);
    }

    logger.info(`Task deleted: ${taskId} for tenant ${tenantId}`);
    return successResponse(res, null, 'Task deleted successfully');
  } catch (error) {
    logger.error(`Delete task error: ${error}`);
    return errorResponse(res, error, 'Failed to delete task', 500);
  }
};
