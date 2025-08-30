import { Request, Response, NextFunction } from 'express';
import z from 'zod';
import Task from '../models/Task.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import { taskSchema, updateTaskSchema } from '../validators/schemas';
// import { compareSync } from 'bcryptjs';
interface AuthenticationRequest extends Request{
  user?: {
    id: string;
    role: string;
  }
}

export const createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    const assignerId = req.user?.id;
    if (!tenantId || !assignerId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
      
    }
    const data = taskSchema.parse(req.body);
    console.log(`Attempting to create task and assign to Employee ID: ${data.assignedTo}`);

    const task = new Task({
      ...data,
      tenantId,
      assignedBy: assignerId,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      customer: data.customer ? data.customer : undefined,
    });
    await task.save();

    logger.info(`Task created: ${data.title} for tenant ${tenantId}`);
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    logger.error(`Create task error: ${error}`);
    next(error);
  }
};

export const getTasks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    
    // console.log("Querying tasks for tenantId", tenantId);
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const userRole = req.user?.role;
    const userId = req.user?.id;

    const query: {tenantId: any; assignedTo?: string} = {tenantId};

    if(userRole !== 'admin'){
      query.assignedTo = userId?.toString();
    }
    const tasks = await Task.find(query).populate('assignedBy');
    // const tasks = await Task.find({}).populate('assignedTo customer'); // Temporarily find all tasks
    // const tasks = await Task.find();
    logger.info(`Fetched tasks for user ${userId} with role ${userRole} in tenant ${tenantId}`);
    res.json({ message: 'Tasks fetched successfully', tasks });
  } catch (error) {
    logger.error(`Get tasks error: ${error}`);
    next(error);
  }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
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
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    logger.info(`Task updated: ${updatedTask.title} for tenant ${tenantId}`);
    res.json({ message: 'Task updated successfully', updatedTask });
  } catch (error) {
    logger.error(`Update task error: ${error}`);
    next(error);
  }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ message: 'Tenant not found' });
      return;
    }

    const taskId = req.params.taskId;
    const task = await Task.findOneAndDelete({ _id: taskId, tenantId });

    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    logger.info(`Task deleted: ${taskId} for tenant ${tenantId}`);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    logger.error(`Delete task error: ${error}`);
    next(error);
  }
};