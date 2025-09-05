import { z } from 'zod';
import { Request, Response } from 'express-serve-static-core';
import Quotation from '../models/Quotation.model';
import Inventory from '../models/Inventory.model';
import SalesOrder from '../models/SalesOrder.model';
import { logger } from '../utils/logger';
import { errorResponse, successResponse } from '../utils/response';
import { getNextQuotationNumber } from '../utils/getNextQuotationNumber';
import { generateInvoicePDF, storeInvoicePDF } from '../utils/pdfGenerator';
import TenantModel from '../models/Tenant.model';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import Invoice from '../models/Invoice.model';
import { getNextInvoiceNumber } from '../utils/getNextInvoiceNumber';
import CustomerModel from '../models/Customer.model';


import LeadModel from '../models/Lead.model';
import { createSalesOrder } from './salesOrder.controller';
import { NextFunction } from 'express';
import { salesOrderSchema } from 'src/validators/schemas';
const GST_RATE = 0.18; // 18% GST

const invoiceSchema = z.object({
    tenantId: z.string().min(1, 'Tenant ID is required'),
    customerId: z.string().optional().nullable(),
    leadId: z.string().optional().nullable(),
    quotationId: z.string().optional(),
    invoiceNumber: z.string().optional(),
    items: z.array(
        z.object({
            inventoryId: z.string().optional(),
            description: z.string().min(1, 'Description is required'),
            quantity: z.number().min(1, 'Quantity must be at least 1'),
            unitPrice: z.number().min(0, 'Unit price must be non-negative'),
            total: z.number().min(0, 'Total must be non-negative'),
        })
    ).min(1, 'At least one item is required'),
    totalAmount: z.number().min(0, 'Total amount must be non-negative').optional(),
    gstApplied: z.boolean().optional(),
    status: z.enum(['Paid', 'Unpaid', 'Partial']).optional(),
    paymentTerms: z.string().optional(),
    dueDate: z.preprocess(
        (val) => (typeof val === 'string' || typeof val === 'number' || val instanceof Date ? new Date(val) : undefined),
        z.date().optional()
    ),
    notes: z.string().optional(),
    pdfUrl: z.string().optional(),
}).refine(
    (data) => (!!data.customerId) !== (!!data.leadId),
    {
        message: 'Either customerId or leadId must be provided, but not both',
        path: ['customerId', 'leadId'],
    }
);

type SalesOrderInput = z.infer<typeof salesOrderSchema>;

export const createInvoice = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const parsed = invoiceSchema.safeParse(req.body);
        if (!parsed.success) {
            return errorResponse(res, parsed.error.format(), 'Validation failed', 400);
        }
        const invoiceData = parsed.data;

        // 2. Get next invoice number
        invoiceData.invoiceNumber = await getNextInvoiceNumber(invoiceData.tenantId);

        // 3. Fetch tenant and customer
        const tenant = await TenantModel.findById(invoiceData.tenantId);
        if (!tenant) return errorResponse(res, null, 'Tenant not found', 404);

        if (invoiceData.customerId) {
            const customer = await CustomerModel.findById(invoiceData.customerId);
            if (!customer) return errorResponse(res, null, 'Customer not found', 404);
            invoiceData.customerId = customer._id.toString();
        } else if (invoiceData.leadId) {
            const lead = await LeadModel.findById(invoiceData.leadId);
            if (!lead) return errorResponse(res, null, 'Lead not found', 404);
            invoiceData.leadId = lead._id.toString(); // <-- This was missing
        }

        // 4. Calculate total amount if not provided
        if (!invoiceData.totalAmount) {
            invoiceData.totalAmount = invoiceData.items.reduce(
                (sum, item) => sum + item.total,
                0
            );
        }

        // 5. Apply GST if needed
        if (invoiceData.gstApplied) {
            invoiceData.totalAmount = parseFloat(
                (invoiceData.totalAmount * (1 + 0.18)).toFixed(2)
            );
        }

        // 6. Save invoice in DB
        const invoice = new Invoice(invoiceData);
        await invoice.save();

        // 7. Generate PDF and store URL
        const pdfBuffer = await generateInvoicePDF(invoice, tenant);
        const pdfUrl = await storeInvoicePDF(pdfBuffer, invoice.invoiceNumber, invoice.tenantId.toString());
        invoice.pdfUrl = pdfUrl;
        await invoice.save();

        // Update Quotation
        const quotationId = invoice.quotationId;
        await Quotation.findByIdAndUpdate(quotationId, { isInvoiceSent: true, invoicePdfUrl: pdfUrl });

        // Update Sales
        // Fetch quotation
        const quotation = await Quotation.findById(quotationId).populate('customerId').populate('leadId');
        if (!quotation) throw new Error("Quotation not found");

        // Build payload for sales order
        const salesPayload: SalesOrderInput = {
            orderNumber: `SO-${Date.now()}`,
            quotationId: String(quotation._id),
            items: quotation.items.map((item: any) => ({
                partName: item.partName || item.description,
                serialNumber: item.serialNumber || "",
                description: item.description,
                quantity: item.quantity,
                rate: item.unitPrice,
                warranty: item.warranty || "1 Year",
                gstAmount: item.gstAmount || 0,
                total: item.total,
            })),
            totalAmount: quotation.totalAmount,
            status: 'pending',
        };

        if (quotation.customerId) {
            salesPayload.customerId = quotation.customerId._id.toString();
        } else if (quotation.leadId) {
            salesPayload.leadId = quotation.leadId._id.toString();
        }

        // Call your existing controller function
        const data = salesOrderSchema.parse(salesPayload);
        const salesOrder = new SalesOrder({
            ...data,
            tenantId: req.tenant?._id,
            saleDate: new Date(),
        });
        await salesOrder.save();
        logger.info(`Sales order created: ${data.orderNumber} for tenant ${req.tenant?._id}`);

        // 8. Return success response
        return successResponse(res, invoice, 'Invoice created successfully');
    } catch (error: any) {
        logger.error(`Create quotation error: ${error.message || error}`);
        return errorResponse(res, error, 'Failed to send invoice', 500);
    }
}

export const getInvoiceById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const populateOptions = [
            {
                path: 'customerId',
                model: 'Customer',
                select: 'fixedFields',
                // match: { $expr: { $eq: ['$category', 'jobs'] } },
            },
            {
                path: 'leadId',
                model: 'Lead',
                select: 'fixedFields',
            },
            {
                path: 'items.inventoryId',
                model: 'Inventory',
                select: 'fixedFields',
            },
        ];

        const invoice = await Invoice.findById(id)
            .populate(populateOptions)
            .exec();

        if (!invoice || invoice.tenantId.toString() !== req.tenant?._id.toString()) {
            return errorResponse(res, null, 'Invoice not found', 404);
        }

        return successResponse(res, invoice, 'Invoice fetched successfully', 200);
    } catch (error: any) {
        logger.error(`Get Invoice by ID error: ${error.message}`);
        return errorResponse(res, error, 'Failed to fetch invoice', 500);
    }
}

export const getInvoices = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const tenantId = req.tenant?._id;
        if (!tenantId) return errorResponse(res, null, "Tenant not found", 401);
        if (!req.user?.id) return errorResponse(res, null, 'User not authenticated', 401);

        const query: {
            tenantId: string | mongoose.Types.ObjectId;
            assignee?: string;
        } = { tenantId };

        if (req.user.role !== 'admin') {
            query.assignee = req.user.id.toString();
        }

        const populateOptions = [
            {
                path: 'customerId',
                model: 'Customer',
                select: 'fixedFields',
            },
            {
                path: 'leadId',
                model: 'Lead',
                select: 'fixedFields',
            },
            {
                path: 'quotationId',
                model: 'Quotation',
                select: 'quotationNumber totalAmount',
            },
            {
                path: 'items.inventoryId',
                model: 'Inventory',
                select: 'fixedFields',
            },
        ];

        const invoices = await Invoice.find(query)
            .populate(populateOptions)
            .exec();

        invoices.forEach((invoice) => {
            logger.info(`Invoice ${invoice.invoiceNumber}: customerId=${invoice.customerId?._id || 'null'}, quotationId=${invoice.quotationId?._id || 'null'}, status=${invoice.status}`);
        });

        return successResponse(res, invoices, 'Invoices fetched successfully', 200);

    } catch (error: any) {
        console.log(error);
    }
}
