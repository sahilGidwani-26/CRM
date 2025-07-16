import { Request, Response } from 'express';
import z from 'zod';
import Task from '../models/Task.model';
import { logger } from '../utils/logger';
import { errorResponse } from 'src/utils/response';

const taskSchema = z.object({
  assignedTo: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(['open', 'in-progress', 'completed']).optional(),
});

export const createTask = async (req: Request, res: Response) => {
  try {
    const data = taskSchema.parse(req.body);
    const task = new Task({
      ...data,
      tenantId: req.tenant?._id,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    });
    await task.save();
    logger.info(`Task created: ${data.title} for tenant ${req.tenant?._id}`);
    res.status(201).json(task);
  } catch (error) {
    logger.error(`Create task error: ${error}`);
    // res.status(500).json({ message: 'Error creating task', error });
    return errorResponse(res, "", ' create task error  ', 500);
  }
};

export const getTasks = async (req: Request, res: Response) => {
  try {
    const tasks = await Task.find({ tenantId: req.tenant?._id }).populate('assignedTo');
    res.json(tasks);
  } catch (error) {
    logger.error(`Get tasks error: ${error}`);
    // res.status(500).json({ message: 'Error fetching tasks', error });
    return errorResponse(res, "", 'error fetching tasks', 500);
  }
};
