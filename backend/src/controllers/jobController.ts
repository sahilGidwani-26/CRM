import { Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

// Get all jobs
export const getJobs = async (_req: Request, res: Response) => {
  try {
    const jobs = await prisma.task.findMany({
      include: { customer: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(jobs);
  } catch (err) {
    res.status(500).send('Error fetching jobs');
  }
};

// Add a new job
export const addJob = async (req: Request, res: Response) => {
  const { title, description, dueDate, customerId, status, assignee } = req.body;
  try {
    await prisma.task.create({
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        customerId,
        status: status || 'Pending',
        assignee,
      },
    });
    res.status(201).send('Job added');
  } catch (err) {
    res.status(500).send('Error adding job');
  }
};

// Update a job
export const updateJob = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, dueDate, customerId, status, assignee } = req.body;
  try {
    await prisma.task.update({
      where: { id },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        customerId,
        status,
        assignee,
      },
    });
    res.send('Job updated');
  } catch (err) {
    res.status(500).send('Error updating job');
  }
};

// Delete a job
export const deleteJob = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.task.delete({ where: { id } });
    res.send('Job deleted');
  } catch (err) {
    res.status(500).send('Error deleting job');
  }
};
