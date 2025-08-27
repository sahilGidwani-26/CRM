import { Request, Response, NextFunction } from 'express';
import SalesOrder from '../models/SalesOrder.model';
import { Expense } from '../models/Expenses.model';
import Inventory from '../models/Inventory.model';
import mongoose from 'mongoose';
import LeadModel from 'src/models/Lead.model';
import TaskModel from 'src/models/Task.model';
import CustomerModel from 'src/models/Customer.model';

export const getSalesDashboard = async (req: Request, res: Response, next: NextFunction) => {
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
            id: { $arrayElemAt: ['$productDetails._id', 0] },
            name: '$_id',
            itemsSold: 1,
            image: { $arrayElemAt: ['$productDetails.image', 0] }
          }
        }
      ]),

      // Recent Orders
      SalesOrder.find({ tenantId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customerId', 'fixedFields.name fixedFields.email')
    ]);

    res.json({
      stats: {
        totalIncome: totalIncome[0]?.total || 0,
        totalExpense: totalExpense[0]?.total || 0,
        totalBalance: (totalIncome[0]?.total || 0) - (totalExpense[0]?.total || 0),
        totalSalesTax: totalSalesTax[0]?.total || 0
      },
      revenueOverview: revenueOverview.map(r => ({
        date: r._id,
        total: r.total
      })),
      bestSellingProducts: bestSellingProductsAgg.map(p => ({
        id: p.id?.toString() || null,
        name: p.name,
        itemsSold: p.itemsSold,
        image: p.image || '/placeholder.png'
      })),
      recentOrders: recentOrders.map(o => ({
          id: o.orderNumber,
          customer: (o.customerId as any)?.fixedFields?.name || 'Unknown',
          items: o.items.length,
          amount: o.totalAmount,
          status: o.status,
          paymentMethod: 'Cash'
        }))
      // recentOrdersFull:recentOrders
    });

  } catch (err) {
    next(err);
  }
};


export const getCRMDashboard = async (req: Request, res: Response) => {
  try {
    // Colors for pipeline stages
    const COLORS = ["#3b82f6", "#8b5cf6", "#14b8a6", "#f43f5e", "#22c55e"];

    // Stage names in order
    const salesPipelineStages = [
      { key: "lead", label: "Lead" },
      { key: "qualified", label: "Qualified" },
      { key: "proposal", label: "Proposal" },
      { key: "negotiation", label: "Negotiation" },
      { key: "closed_won", label: "Closed Won" }
    ];

    // Totals
    const totalCustomers = await CustomerModel.countDocuments();
    const totalDeals = await LeadModel.countDocuments({ stage: "closed_won" });

    const totalRevenueAgg = await LeadModel.aggregate([
      { $match: { stage: "closed_won" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const totalRevenue = totalRevenueAgg.length > 0 ? totalRevenueAgg[0].total : 0;

    // Leads by Source
    const leadsBySourceAgg = await LeadModel.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } }
    ]);
    const leadsBySource: Record<string, number> = {
      email: 0,
      call: 0,
      social: 0,
      referral: 0,
      other: 0
    };
    leadsBySourceAgg.forEach((src) => {
      leadsBySource[src._id] = src.count;
      console.log(leadsBySource)
    });

    // Sales Pipeline array format
    const salesPipelineCounts: { deals: number; amount: number }[] = [];
    let totalDealsCount = 0;

    for (const stage of salesPipelineStages) {
      const dealsCount = await LeadModel.countDocuments({ stage: stage.key });

      const stageAmountAgg = await LeadModel.aggregate([
        { $match: { stage: stage.key } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]);
      const stageAmount =
        stageAmountAgg.length > 0 ? stageAmountAgg[0].total : 0;

      totalDealsCount += dealsCount;
      salesPipelineCounts.push({
        deals: dealsCount,
        amount: stageAmount
      });
    }

    const formatCurrency = (num: number) =>
      `₹${num.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

    const salesPipelineData = salesPipelineStages.map((stage, index) => {
      const stageData = salesPipelineCounts[index];
      return {
        name: stage.label,
        value:
          totalDealsCount > 0
            ? parseFloat(
              ((stageData.deals / totalDealsCount) * 100).toFixed(1)
            )
            : 0,
        deals: stageData.deals,
        amount: formatCurrency(stageData.amount),
        fill: COLORS[index % COLORS.length]
      };
    });

    // Recent Leads (formatted)
    const recentLeadsRaw = await LeadModel.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      // .select("status email amount id")
      .lean();

    const recentLeads = recentLeadsRaw.map((lead) => ({
      id: lead.id || lead._id?.toString(),
      status: lead.fixedFields?.status || "unknown",
      email: lead.fixedFields?.email || "",
      amount: formatCurrency(0)
      // amount: formatCurrency(lead!.amount || 0)
    }));

    // Tasks (formatted)
    const tasksRaw = await TaskModel.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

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

    const tasks = tasksRaw.map((task, index) => ({
      id: task._id?.toString(),
      title: task.title,
      description: task.description || "",
      dueDate: formatDueDate(task.dueDate),
      completed: task.status === "completed"
    }));

    res.json({
      totals: {
        customers: totalCustomers,
        deals: totalDeals,
        revenue: totalRevenue
      },
      leadsBySource,
      salesPipeline: salesPipelineData,
      recentLeads,
      tasks
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
};




