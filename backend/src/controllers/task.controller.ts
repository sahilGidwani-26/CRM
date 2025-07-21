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
  status: z.enum(["open", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

const updateTaskSchema = z.object({
  assignedTo: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["open", "in-progress", "completed"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

export const createTask = async (req: Request, res: Response) => {
  try {
    const data = taskSchema.parse(req.body);
    const task = new Task({
      ...data,
      tenantId: req.tenant?._id || "66a7c0a701f1f1f1f1f1f101",
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    });
    await task.save();
    logger.info(`Task created: ${data.title} for tenant ${req.tenant?._id}`);
    res.status(201).json(task);
  } catch (error) {
    logger.error(`Create task error: ${error}`);
    res.status(500).json({ message: 'Error creating task', error });
    return errorResponse(res, "", ' create task error  ', 500);

  }
};

export const getTasks = async (req: Request, res: Response) => {
  try {
    const tasks = await Task.find({
      tenantId: req.tenant?._id || "66a7c0a701f1f1f1f1f1f101",
    }).populate("assignedTo");
    res.json({
      success: true,
      message: "Fetch all task successfull",
      tasks,
    });
  } catch (error) {
    logger.error(`Get tasks error: ${error}`);
    res.status(500).json({ message: 'Error fetching tasks', error });
    return errorResponse(res, "", 'error fetching tasks', 500);

  }
};

export const updateTask = async (req: Request, res: Response) => {
  try {
    const taskId = req.params.taskId;

    // Validate input
    const data = updateTaskSchema.parse(req.body);

    // Convert dueDate to Date if present
    if (data.dueDate) {
      data.dueDate = new Date(data.dueDate).toISOString();
    }

    const updatedTask = await Task.findOneAndUpdate(
      {_id: taskId, tenantId: req.tenant?._id || "66a7c0a701f1f1f1f1f1f101"},
      {$set: data},
      {new: true, runValidators: true}
    ).populate("assignedTo");

    if (!updatedTask) {
      return res.status(404).json({message: "Task not found"});
    }

    logger.info(
      `Task updated: ${updatedTask.title} by tenant ${req.tenant?._id}`
    );
    res.json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error: any) {
    logger.error(`Update task error: ${error.message || error}`);
    res.status(500).json({
      message: "Error updating task",
      error: error.message || error,
    });
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const taskId = req.params.taskId;

    const task = await Task.findOneAndDelete({
      _id: taskId,
      tenantId: req.tenant?._id || "66a7c0a701f1f1f1f1f1f101",
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or does not belong to this tenant",
      });
    }

    logger.info(`Task deleted: ${taskId} for tenant ${req.tenant?._id}`);
    res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    logger.error(`Delete task error: ${error}`);
    res.status(500).json({message: "Error deleting task", error});
  }
};

//  this manual tenant id data to do in dynamice
