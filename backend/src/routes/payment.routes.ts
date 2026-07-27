import { Router } from 'express';
import { createOrder } from '../controllers/order.controller';
import { verifyPayment } from '../controllers/payment.controller';

const router = Router();

/**
 * @openapi
 * /api/payment/create-order:
 *   post:
 *     summary: Create a new Razorpay order
 *     tags: [Payment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 500
 *                 description: Amount in rupees. Converted to paise internally.
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Invalid or missing amount
 */
router.post('/create-order', createOrder);

/**
 * @openapi
 * /api/payment/verify:
 *   post:
 *     summary: Verify a Razorpay payment signature after checkout
 *     tags: [Payment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [razorpay_order_id, razorpay_payment_id, razorpay_signature]
 *             properties:
 *               razorpay_order_id:
 *                 type: string
 *                 example: order_TG82Ep1xOIZhh7
 *               razorpay_payment_id:
 *                 type: string
 *                 example: pay_TG82Ep1xOIZhh7
 *               razorpay_signature:
 *                 type: string
 *                 example: 3e1b0361bb7139db058d370125e2a983aae34fd854677f99796749ca36cf14c9
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *       400:
 *         description: Verification failed or required fields missing
 *       404:
 *         description: No matching order found for this payment
 */
router.post('/verify', verifyPayment);

export default router;
