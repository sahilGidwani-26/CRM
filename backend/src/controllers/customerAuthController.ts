import { Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';
import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../app'; // or use process.env.SECRET_KEY

const prisma = new PrismaClient();

// Register customer
export const customerRegister = async (req: Request, res: Response): Promise<void> => {
  const { name, email, phone, company } = req.body;

  try {
    const existing = await prisma.customer.findUnique({ where: { email } });
    if (existing) {
      res.status(400).json({ message: 'Email already registered' });
      return;
    }

    const customer = await prisma.customer.create({
      data: { name, email, phone, company },
    });

    const token = jwt.sign({ id: customer.id, email: customer.email }, SECRET_KEY, { expiresIn: '1h' });

    res.status(201).json({
      message: 'Customer registered successfully',
      token,
      customer,
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error });
  }
};

// Login customer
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

// Auth check (protected)
export const customerAuthCheck = (req: Request, res: Response): void => {
  res.json({ message: 'Token is valid', user: req.user });
};
