import { Request, Response } from 'express';
import { Pool } from 'pg';
import { pool } from '../app';

export const getCustomers = async (req: Request, res: Response) => {
  const result = await pool.query('SELECT * FROM customers');
  res.json(result.rows);
};

export const addCustomer = async (req: Request, res: Response) => {
  const { name, email, status } = req.body;
  await pool.query('INSERT INTO customers (name, email, status) VALUES ($1, $2, $3)', [name, email, status]);
  res.status(201).send('Customer added');
};

export const updateCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, status } = req.body;
  await pool.query('UPDATE customers SET name = $1, email = $2, status = $3 WHERE id = $4', [name, email, status, id]);
  res.send('Customer updated');
};

export const deleteCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  await pool.query('DELETE FROM customers WHERE id = $1', [id]);
  res.send('Customer deleted');
};