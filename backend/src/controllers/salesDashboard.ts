import { Request, Response, NextFunction } from 'express';
import SalesOrder from '../models/SalesOrder.model';
import { Expense } from '../models/Expenses.model';
import Inventory from '../models/Inventory.model';
import mongoose from 'mongoose';
import LeadModel from '../models/Lead.model';
import TaskModel from '../models/Task.model';
import CustomerModel from '../models/Customer.model';

import { logger } from '../utils/logger';
import Lead from '../models/Lead.model';
import Customer from '../models/Customer.model';
import Quotation from '../models/Quotation.model';

export interface CRMDashboardResponse {
  totals: {
    customers: number;
    deals: number;
    revenue: number;
  };
  leadsBySource: Record<string, number>; // dynamic keys like "email", "call", "website", etc.
  salesPipeline: {
    name: string;
    value: number;  // percentage
    deals: number;
    amount: string; // formatted currency
    fill: string;   // color code
  }[];
  // recentLeads: {
  //   id: string;
  //   name: string;
  //   status: "new" | "contacted" | "qualified" | "lost" | string; // allowing extra statuses if backend changes
  //   email: string;
  //   amount: string;
  //   createdAt: string;
  // }[];
  tasks: {
    id: string;
    title: string;
    description: string;
    dueDate: string; // formatted date
    completed: boolean;
  }[];
  leadStats: {
    total: number,
    new: number,
    contacted: number,
    qualified: number,
    lost: number
  };
  customerStats: {
    total: number,
    active: number,
    inactive: number
  };
  quotationStats: {
    total: number,
    draft: number,
    sent: number,
    accepted: number,
    rejected: number,
    totalAmount: number
  };
  recentLeads: Array<{
    _id: string;
    name: string;
    email?: string;
    status: string;
    createdAt: Date;
  }>;
}


export const getSalesDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = new mongoose.Types.ObjectId(req.query.tenantId as string);

    const [
      totalIncome,
      totalExpense,
      totalSalesTax,
      revenueOverview,
      bestSellingProductsAgg,
      recentOrders
    ] = await Promise.all([
      // Total Income
      SalesOrder.aggregate([
        { $match: { tenantId } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),

      // Total Expense
      Expense.aggregate([
        { $match: { tenantId } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),

      // Total Sales Tax
      SalesOrder.aggregate([
        { $match: { tenantId } },
        { $unwind: '$items' },
        { $group: { _id: null, total: { $sum: '$items.gstAmount' } } }
      ]),

      // Revenue Overview (last 7 days)
      SalesOrder.aggregate([
        { $match: { tenantId } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$saleDate' } },
            total: { $sum: '$totalAmount' }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 7 }
      ]),

      // Best Selling Products with image from Inventory
      SalesOrder.aggregate([
        { $match: { tenantId } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.partName',
            itemsSold: { $sum: '$items.quantity' }
          }
        },
        { $sort: { itemsSold: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'inventories', // collection name
            localField: '_id',   // partName
            foreignField: 'partName',
            as: 'productDetails'
          }
        },
        {
          $project: {
            _id: 1,
            itemsSold: 1,
            image: { $arrayElemAt: ['$productDetails.image', 0] }
          }
        }
      ]),

      // Recent Orders
      SalesOrder.aggregate([
        { $match: { tenantId } },
        { $sort: { saleDate: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'customers',
            localField: 'customerId',
            foreignField: '_id',
            as: 'customer'
          }
        },
        {
          $project: {
            orderNumber: 1,
            saleDate: 1,
            totalAmount: 1,
            status: 1,
            customerName: { $arrayElemAt: ['$customer.fixedFields.name', 0] }
          }
        }
      ])
    ]);

    const income = totalIncome[0]?.total || 0;
    const expense = totalExpense[0]?.total || 0;
    const salesTax = totalSalesTax[0]?.total || 0;

    const revenueData = revenueOverview.map((day) => ({
      name: new Date(day._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: day.total
    }));

    const bestSellingProducts = bestSellingProductsAgg.map((product) => ({
      name: product._id,
      value: product.itemsSold,
      image: product.image
    }));

    const recentOrdersFormatted = recentOrders.map((order) => ({
      id: order._id,
      orderNumber: order.orderNumber,
      date: new Date(order.saleDate).toLocaleDateString(),
      customer: order.customerName,
      totalAmount: order.totalAmount,
      status: order.status
    }));

    // Fetch additional data
    const [leadsBySource, salesPipelineCounts, totalCustomers, totalDeals, totalRevenue, recentLeadsRaw, tasksRaw] = await Promise.all([
      // Leads by Source
      LeadModel.aggregate([
        { $match: { tenantId } },
        { $group: { _id: '$fixedFields.leadSource', count: { $sum: 1 } } }
      ]),

      // Sales Pipeline
      LeadModel.aggregate([
        { $match: { tenantId } },
        {
          $group: {
            _id: '$fixedFields.status',
            count: { $sum: 1 },
            value: { $sum: { $toDouble: { $or: ['$fixedFields.amount', 0] } } } // Assuming amount is a string or number
          }
        }
      ]),

      CustomerModel.countDocuments({ tenantId }),

      LeadModel.countDocuments({ tenantId }),

      SalesOrder.aggregate([
        { $match: { tenantId } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]).then(result => result[0]?.total || 0),

      LeadModel.find({ tenantId }).sort({ createdAt: -1 }).limit(5),

      TaskModel.find({ tenantId }).sort({ createdAt: -1 }).limit(5)
    ]);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

    const leadsBySourceData = leadsBySource.map((source, index) => ({
      name: source._id || 'Unknown',
      value: source.count,
      fill: COLORS[index % COLORS.length]
    }));

    const salesPipelineStages = [
      { value: 'new', label: 'New' },
      { value: 'contacted', label: 'Contacted' },
      { value: 'qualified', label: 'Qualified' },
      { value: 'lost', label: 'Lost' }
    ];

    const totalDealsCount = salesPipelineCounts.reduce((sum, stage) => sum + stage.count, 0);
    const totalPipelineValue = salesPipelineCounts.reduce((sum, stage) => sum + stage.value, 0);
    const formatCurrency = (amount: number) => `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    const salesPipelineData = salesPipelineStages.map((stage, index) => {
      const stageData = salesPipelineCounts.find((s) => s._id === stage.value) || { count: 0, value: 0 };
      return {
        name: stage.label,
        value: totalDealsCount > 0 ? parseFloat(((stageData.count / totalDealsCount) * 100).toFixed(1)) : 0,
        deals: stageData.count,
        amount: formatCurrency(stageData.value),
        fill: COLORS[index % COLORS.length]
      };
    });

    // Recent Leads (formatted)
    const recentLeads = recentLeadsRaw.map((lead) => ({
      id: lead._id.toString(),
      status: lead.fixedFields?.status || "unknown",
      email: lead.fixedFields?.email || "",
      amount: formatCurrency(0) // Update if amount exists
    }));

    // Tasks (formatted)
    const formatDueDate = (date: Date | undefined) => {
      if (!date) return "";
      const today = new Date();
      const diffDays = Math.floor(
        (date.getTime() - today.setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Tomorrow";
      if (diffDays === -1) return "Yesterday";
      return date.toLocaleDateString("en-US");
    };

    const tasks = tasksRaw.map((task) => ({
      id: task._id.toString(),
      title: task.title,
      description: task.description || "",
      dueDate: formatDueDate(task.dueDate),
      completed: task.status === "completed"
    }));

    res.json({
      totals: {
        customers: totalCustomers,
        deals: totalDealsCount,
        revenue: totalRevenue
      },
      leadsBySource: leadsBySourceData,
      salesPipeline: salesPipelineData,
      recentLeads,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

export const getCRMDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
      res.status(401).json({ success: false, message: 'Tenant not found' });
      return;
    }

    const tenantObjId = new mongoose.Types.ObjectId(tenantId);

    // Parallel fetch all aggregates
    const [
      totalCustomers,
      totalDeals,
      totalRevenue,
      leadsBySourceAgg,
      salesPipelineAgg,
      leadStatsRaw,
      customerStatsRaw,
      quotationStatsRaw,
      recentLeadsRaw,
      tasksRaw
    ] = await Promise.all([
      CustomerModel.countDocuments({ tenantId: tenantObjId }),
      LeadModel.countDocuments({ tenantId: tenantObjId }),
      SalesOrder.aggregate([
        { $match: { tenantId: tenantObjId } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]).then(r => r[0]?.total || 0),
      LeadModel.aggregate([
        { $match: { tenantId: tenantObjId } },
        { $group: { _id: '$fixedFields.leadSource', count: { $sum: 1 } } }
      ]),
      LeadModel.aggregate([
        { $match: { tenantId: tenantObjId } },
        {
          $group: {
            _id: '$fixedFields.status',
            count: { $sum: 1 },
            value: { $sum: { $toDouble: { $ifNull: ['$fixedFields.amount', 0] } } }
          }
        }
      ]),
      LeadModel.aggregate([
        { $match: { tenantId: tenantObjId } },
        { $group: { _id: '$fixedFields.status', count: { $sum: 1 } } }
      ]),
      CustomerModel.aggregate([
        { $match: { tenantId: tenantObjId } },
        { $group: { _id: '$fixedFields.status', count: { $sum: 1 } } }
      ]),
      Quotation.aggregate([
        { $match: { tenantId: tenantObjId } },
        { $group: { _id: '$status', count: { $sum: 1 }, totalAmount: { $sum: '$totalAmount' } } }
      ]),
      LeadModel.find({ tenantId: tenantObjId }).sort({ createdAt: -1 }).limit(5).lean(),
      TaskModel.find({ tenantId: tenantObjId }).sort({ createdAt: -1 }).limit(5).lean()
    ]);

    const formatCurrency = (amount: number) =>
      `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    const leadStats = {
      total: totalDeals,
      new: leadStatsRaw.find(s => s._id === 'new')?.count || 0,
      contacted: leadStatsRaw.find(s => s._id === 'contacted')?.count || 0,
      qualified: leadStatsRaw.find(s => s._id === 'qualified')?.count || 0,
      lost: leadStatsRaw.find(s => s._id === 'lost')?.count || 0
    };

    const customerStats = {
      total: totalCustomers,
      active: customerStatsRaw.find(s => s._id === 'active')?.count || 0,
      inactive: customerStatsRaw.find(s => s._id === 'inactive')?.count || 0
    };

    const quotationStats = {
      total: quotationStatsRaw.reduce((sum, s) => sum + (s.count || 0), 0),
      draft: quotationStatsRaw.find(s => s._id === 'draft')?.count || 0,
      sent: quotationStatsRaw.find(s => s._id === 'sent')?.count || 0,
      accepted: quotationStatsRaw.find(s => s._id === 'accepted')?.count || 0,
      rejected: quotationStatsRaw.find(s => s._id === 'rejected')?.count || 0,
      totalAmount: quotationStatsRaw.reduce((sum, s) => sum + (s.totalAmount || 0), 0)
    };

    const leadsBySource = leadsBySourceAgg.reduce((acc, src) => {
      acc[src._id || 'Unknown'] = src.count;
      return acc;
    }, {} as Record<string, number>);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];
    const totalDealsCount = salesPipelineAgg.reduce((sum, s) => sum + s.count, 0);
    const salesPipeline = ['new', 'contacted', 'qualified', 'lost'].map((stage, i) => {
      const s = salesPipelineAgg.find(s => s._id === stage) || { count: 0, value: 0 };
      return {
        name: stage.charAt(0).toUpperCase() + stage.slice(1),
        value: totalDealsCount ? parseFloat(((s.count / totalDealsCount) * 100).toFixed(1)) : 0,
        deals: s.count,
        amount: formatCurrency(s.value),
        fill: COLORS[i % COLORS.length]
      };
    });

    const tasks = tasksRaw.map(task => ({
      id: task._id.toString(),
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate ? task.dueDate.toLocaleDateString('en-US') : '',
      completed: task.status === 'completed'
    }));

    const recentLeads = recentLeadsRaw.map(lead => ({
      _id: lead._id,
      name: lead.fixedFields?.name,
      email: lead.fixedFields?.email,
      status: lead.fixedFields?.status,
      createdAt: lead.createdAt
    }));

    const response: CRMDashboardResponse = {
      totals: { customers: totalCustomers, deals: totalDeals, revenue: totalRevenue },
      leadsBySource,
      salesPipeline,
      tasks,
      leadStats,
      customerStats,
      quotationStats,
      recentLeads
    };

    res.status(200).json({ success: true, data: response, message: 'CRM dashboard data retrieved successfully' });
  } catch (error: any) {
    logger.error(`Get CRM dashboard error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message || 'Failed to retrieve CRM dashboard data' });
  }
};
