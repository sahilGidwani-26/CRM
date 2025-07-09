import { Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
const prisma = new PrismaClient();
import { SECRET_KEY } from '../app';



export const customerLogin = async (req: Request, res: Response): Promise<void> => {
  const { email, phone } = req.body;

  try {
    const customer = await prisma.customer.findUnique({ where: { email } });

    if (!customer || customer.phone !== phone) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign({ id: customer.id, email: customer.email }, SECRET_KEY, { expiresIn: '1h' });

    res.json({
      message: 'Login successful',
      token,
      customer,
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err });
  }
};


export const getCustomers = async (_req: Request, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({ include: { tasks: true } });
    res.json(customers);
  } catch (err) {
    res.status(500).send('Error fetching customers');
  }
};

export const addCustomer = async (req: Request, res: Response) => {
  const { name, email, phone, company } = req.body;
  try {
    await prisma.customer.create({
      data: { name, email, phone, company },
    });
    res.status(201).send('Customer added');
  } catch (err) {
    res.status(500).send('Error adding customer');
  }
};

export const updateCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, phone, company } = req.body;
  try {
    await prisma.customer.update({
      where: { id },
      data: { name, email, phone, company },
    });
    res.send('Customer updated');
  } catch (err) {
    res.status(500).send('Error updating customer');
  }
};

export const deleteCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.customer.delete({ where: { id } });
    res.send('Customer deleted');
  } catch (err) {
    res.status(500).send('Error deleting customer');
  }
};
