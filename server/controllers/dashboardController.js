const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Activity = require('../models/Activity');
const User = require('../models/User');

// @desc  Get dashboard KPIs and charts data
// @route GET /api/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const userFilter = req.user.role === 'sales_rep' ? { assignedTo: req.user._id } : {};

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalLeads,
      newLeadsThisMonth,
      totalCustomers,
      totalDeals,
      wonDeals,
      lostDeals,
      openDeals,
      revenueWon,
      dealsByStage,
      recentActivities,
      topReps,
      monthlyRevenue,
    ] = await Promise.all([
      Lead.countDocuments(userFilter),
      Lead.countDocuments({ ...userFilter, createdAt: { $gte: startOfMonth } }),
      Customer.countDocuments(userFilter),
      Deal.countDocuments(userFilter),
      Deal.countDocuments({ ...userFilter, stage: 'won' }),
      Deal.countDocuments({ ...userFilter, stage: 'lost' }),
      Deal.countDocuments({ ...userFilter, stage: { $nin: ['won', 'lost'] } }),

      // Total revenue from won deals
      Deal.aggregate([
        { $match: { ...userFilter, stage: 'won' } },
        { $group: { _id: null, total: { $sum: '$value' } } },
      ]),

      // Deals by stage
      Deal.aggregate([
        { $match: userFilter },
        { $group: { _id: '$stage', count: { $sum: 1 }, value: { $sum: '$value' } } },
      ]),

      // Recent activities
      Activity.find(req.user.role === 'sales_rep' ? { createdBy: req.user._id } : {})
        .populate('createdBy', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(10),

      // Top reps by won deal value
      Deal.aggregate([
        { $match: { stage: 'won' } },
        { $group: { _id: '$assignedTo', totalValue: { $sum: '$value' }, count: { $sum: 1 } } },
        { $sort: { totalValue: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'rep' } },
        { $unwind: '$rep' },
        { $project: { totalValue: 1, count: 1, 'rep.name': 1, 'rep.avatar': 1, 'rep.email': 1 } },
      ]),

      // Monthly revenue for last 6 months
      Deal.aggregate([
        {
          $match: {
            stage: 'won',
            actualCloseDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$actualCloseDate' }, month: { $month: '$actualCloseDate' } },
            revenue: { $sum: '$value' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const winRate = (wonDeals + lostDeals) > 0
      ? Math.round((wonDeals / (wonDeals + lostDeals)) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        kpis: {
          totalLeads,
          newLeadsThisMonth,
          totalCustomers,
          totalDeals,
          wonDeals,
          lostDeals,
          openDeals,
          totalRevenue: revenueWon[0]?.total || 0,
          winRate,
        },
        dealsByStage,
        recentActivities,
        topReps,
        monthlyRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc  Get reports data (CSV exportable)
// @route GET /api/dashboard/reports
exports.getReports = async (req, res, next) => {
  try {
    const { startDate, endDate, format } = req.query;
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const filter = {};
    if (Object.keys(dateFilter).length) filter.createdAt = dateFilter;
    if (req.user.role === 'sales_rep') filter.assignedTo = req.user._id;

    const deals = await Deal.find(filter)
      .populate('assignedTo', 'name email')
      .populate('relatedTo.id')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      const csv = [
        'Title,Stage,Value,Probability,Assigned To,Close Date,Created At',
        ...deals.map((d) =>
          `"${d.title}","${d.stage}","${d.value}","${d.probability}%","${d.assignedTo?.name || ''}","${d.expectedCloseDate ? new Date(d.expectedCloseDate).toLocaleDateString() : ''}","${new Date(d.createdAt).toLocaleDateString()}"`
        ),
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="crm-report.csv"');
      return res.send(csv);
    }

    res.json({ success: true, count: deals.length, data: deals });
  } catch (err) {
    next(err);
  }
};
