import { Request, Response } from 'express';
import { Pool } from 'pg';
import { pool } from '../app';

export const getTasks = async (req: Request, res: Response) => {
  const result = await (pool as Pool).query('SELECT * FROM tasks');
  res.json(result.rows);
};

export const addTask = async (req: Request, res: Response) => {
  const { title, customer_id, status } = req.body;
  await (pool as Pool).query('INSERT INTO tasks (title, customer_id, status) VALUES ($1, $2, $3)', [title, customer_id, status]);
  res.status(201).send('Task added');
};

export const updateTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, customer_id, status } = req.body;
  await (pool as Pool).query('UPDATE tasks SET title = $1, customer_id = $2, status = $3 WHERE id = $4', [title, customer_id, status, id]);
  res.send('Task updated');
};

export const deleteTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  await (pool as Pool).query('DELETE FROM tasks WHERE id = $1', [id]);
  res.send('Task deleted');
};