import crypto from 'crypto';
import razorpayInstance from '../config/razorpay';
import Payment from '../models/payment.model';

interface CreateOrderInput {
  amount: number; // amount in rupees, NOT paise
  currency?: string;
}

export const createRazorpayOrder = async ({ amount, currency = 'INR' }: CreateOrderInput) => {
  const options = {
    amount: Math.round(amount * 100), // Razorpay expects the smallest currency unit (paise)
    currency,
    receipt: `receipt_${crypto.randomBytes(8).toString('hex')}`,
  };

  const order = await razorpayInstance.orders.create(options);

  await Payment.create({
    razorpayOrderId: order.id,
    amount: Number(order.amount),
    currency: order.currency,
    receipt: options.receipt,
    status: 'created',
  });

  return order;
};
