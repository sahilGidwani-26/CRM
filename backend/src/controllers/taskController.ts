import { Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

export const getTasks = async (_req: Request, res: Response) => {
  try {
    const tasks = await prisma.task.findMany({ include: { customer: true } });
    res.json(tasks);
  } catch (err) {
    res.status(500).send('Error fetching tasks');
  }
};

export const addTask = async (req: Request, res: Response) => {
  const { title, description, dueDate, status, customerId, assignee } = req.body;
  try {
    await prisma.task.create({
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        status: status || 'Pending',
        customerId,
        assignee,
      },
    });
    res.status(201).send('Task added');
  } catch (err) {
    res.status(500).send('Error adding task');
  }
};

export const updateTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, dueDate, status, customerId, assignee } = req.body;
  try {
    await prisma.task.update({
      where: { id },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        status,
        customerId,
        assignee,
      },
    });
    res.send('Task updated');
  } catch (err) {
    res.status(500).send('Error updating task');
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.task.delete({ where: { id } });
    res.send('Task deleted');
  } catch (err) {
    res.status(500).send('Error deleting task');
  }
};
