import { Request, Response, NextFunction } from 'express';
import SalesOrder from '../models/SalesOrder.model';
import { Expense } from '../models/Expenses.model';
import Inventory from '../models/Inventory.model';
import mongoose from 'mongoose';
import LeadModel from 'src/models/Lead.model';
import TaskModel from 'src/models/Task.model';
import CustomerModel from 'src/models/Customer.model';

import { logger } from '../utils/logger';
import Lead from '../models/Lead.model';
import Customer from '../models/Customer.model';
import Quotation from '../models/Quotation.model';

interface CRMDashboardResponse {
  leadStats: {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    lost: number;
  };
  customerStats: {
    total: number;
    active: number;
    inactive: number;
  };
  quotationStats: {
    total: number;
    draft: number;
    sent: number;
    accepted: number;
    rejected: number;
    totalAmount: number;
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
        { $project: {
          _id: 1,
          itemsSold: 1,
          image: { $arrayElemAt: ['$productDetails.image', 0] }
        } }
      ]),

      // Recent Orders
      SalesOrder.aggregate([
        { $match: { tenantId } },
        { $sort: { saleDate: -1 } },
        { $limit: 5 },
        { $lookup: {
          from: 'customers',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer'
        } },
        { $project: {
          orderNumber: 1,
          saleDate: 1,
          totalAmount: 1,
          status: 1,
          customerName: { $arrayElemAt: ['$customer.fixedFields.name', 0] }
        } }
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
        { $group: {
          _id: '$fixedFields.status',
          count: { $sum: 1 },
          value: { $sum: { $toDouble: { $or: ['$fixedFields.amount', 0] } } } // Assuming amount is a string or number
        } }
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

    // Aggregate lead statistics
    const leadStats = await Lead.aggregate([
      { $match: { tenantId: new mongoose.Types.ObjectId(tenantId) } },
      {
        $group: {
          _id: '$fixedFields.status',
          count: { $sum: 1 },
        },
      },
    ]);

    const leadStatsMap = {
      total: await Lead.countDocuments({ tenantId }),
      new: leadStats.find(s => s._id === 'new')?.count || 0,
      contacted: leadStats.find(s => s._id === 'contacted')?.count || 0,
      qualified: leadStats.find(s => s._id === 'qualified')?.count || 0,
      lost: leadStats.find(s => s._id === 'lost')?.count || 0,
    };

    // Aggregate customer statistics
    const customerStats = await Customer.aggregate([
      { $match: { tenantId: new mongoose.Types.ObjectId(tenantId) } },
      {
        $group: {
          _id: '$fixedFields.status',
          count: { $sum: 1 },
        },
      },
    ]);

    const customerStatsMap = {
      total: await Customer.countDocuments({ tenantId }),
      active: customerStats.find(s => s._id === 'active')?.count || 0,
      inactive: customerStats.find(s => s._id === 'inactive')?.count || 0,
    };

    // Aggregate quotation statistics
    const quotationStats = await Quotation.aggregate([
      { $match: { tenantId: new mongoose.Types.ObjectId(tenantId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' },
        },
      },
    ]);

    const quotationStatsMap = {
      total: await Quotation.countDocuments({ tenantId }),
      draft: quotationStats.find(s => s._id === 'draft')?.count || 0,
      sent: quotationStats.find(s => s._id === 'sent')?.count || 0,
      accepted: quotationStats.find(s => s._id === 'accepted')?.count || 0,
      rejected: quotationStats.find(s => s._id === 'rejected')?.count || 0,
      totalAmount: quotationStats.reduce((sum, s) => sum + (s.totalAmount || 0), 0),
    };

    // Fetch recent leads
    const recentLeads = await Lead.find({ tenantId })
      .select('fixedFields.name fixedFields.email fixedFields.status createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const response: CRMDashboardResponse = {
      leadStats: leadStatsMap,
      customerStats: customerStatsMap,
      quotationStats: quotationStatsMap,
      recentLeads: recentLeads.map(lead => ({
        _id: lead._id,
        name: lead.fixedFields.name,
        email: lead.fixedFields.email,
        status: lead.fixedFields.status,
        createdAt: lead.createdAt,
      })),
    };

    res.status(200).json({
      success: true,
      data: response,
      message: 'CRM dashboard data retrieved successfully',
    });
  } catch (error: any) {
    logger.error(`Get CRM dashboard error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to retrieve CRM dashboard data',
    });
  }
};