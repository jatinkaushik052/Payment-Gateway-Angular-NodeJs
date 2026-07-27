import crypto from 'crypto';

interface VerifySignatureInput {
  orderId: string;
  paymentId: string;
  signature: string;
}

export const verifyPaymentSignature = ({ orderId, paymentId, signature }: VerifySignatureInput): boolean => {
  const payload = `${orderId}|${paymentId}`;

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
    .update(payload)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');
  const actualBuffer = Buffer.from(signature, 'utf-8');

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
};
