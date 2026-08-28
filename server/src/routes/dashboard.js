const express = require('express');
const { fn, col, Op } = require('sequelize');
const { User, Policy, Claim, Contact, PremiQuote, PaymentOrder } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    const [
      totalCustomers,
      totalPolicies,
      activePolicies,
      totalClaims,
      openClaims,
      newLeads,
      totalQuotes,
      totalPayments,
      paidPayments,
      pendingPayments,
      revenue,
      claimsByStatus,
      policiesByProduct,
      recentClaims,
      recentLeads,
      recentPayments,
    ] = await Promise.all([
      User.count({ where: { role: 'customer' } }),
      Policy.count(),
      Policy.count({ where: { status: 'active' } }),
      Claim.count(),
      Claim.count({ where: { status: { [Op.notIn]: ['selesai', 'ditolak'] } } }),
      Contact.count({ where: { status: 'baru' } }),
      PremiQuote.count(),
      PaymentOrder.count(),
      PaymentOrder.count({ where: { status: 'paid' } }),
      PaymentOrder.count({ where: { status: { [Op.in]: ['pending', 'challenge'] } } }),
      PaymentOrder.sum('amount', { where: { status: 'paid' } }),
      Claim.findAll({
        attributes: ['status', [fn('COUNT', col('id')), 'count']],
        group: ['status'],
        raw: true,
      }),
      Policy.findAll({
        attributes: ['product_slug', 'product_name', [fn('COUNT', col('id')), 'count']],
        group: ['product_slug', 'product_name'],
        raw: true,
      }),
      Claim.findAll({
        attributes: ['id', 'full_name', 'claim_type', 'status', 'created_at'],
        order: [['created_at', 'DESC']],
        limit: 5,
        raw: true,
      }),
      Contact.findAll({
        attributes: ['id', 'name', 'subject', 'status', 'created_at'],
        order: [['created_at', 'DESC']],
        limit: 5,
        raw: true,
      }),
      PaymentOrder.findAll({
        attributes: ['id', 'order_id', 'product_name', 'amount', 'status', 'payment_type', 'created_at'],
        include: [{ model: User, as: 'customer', attributes: ['name', 'email'] }],
        order: [['created_at', 'DESC']],
        limit: 5,
      }),
    ]);

    res.json({
      totals: {
        customers: totalCustomers,
        policies: totalPolicies,
        activePolicies,
        claims: totalClaims,
        openClaims,
        newLeads,
        quotes: totalQuotes,
        payments: totalPayments,
        paidPayments,
        pendingPayments,
        revenue: Number(revenue || 0),
      },
      claimsByStatus: claimsByStatus.map((r) => ({ ...r, count: Number(r.count) })),
      policiesByProduct: policiesByProduct.map((r) => ({ ...r, count: Number(r.count) })),
      recentClaims,
      recentLeads,
      recentPayments: recentPayments.map((row) => {
        const p = row.get({ plain: true });
        return {
          id: p.id,
          order_id: p.order_id,
          product_name: p.product_name,
          amount: Number(p.amount),
          status: p.status,
          payment_type: p.payment_type,
          created_at: p.created_at,
          customer_name: p.customer?.name,
          customer_email: p.customer?.email,
        };
      }),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
