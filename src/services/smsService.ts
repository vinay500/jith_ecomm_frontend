/**
 * SMS Notification Service (Frontend Simulation)
 * In production, these would call a backend API that sends real SMS via MSG91/Twilio.
 * Masks mobile numbers in logs for privacy.
 */

import { toast } from 'sonner';

const maskMobile = (mobile: string): string => {
  if (mobile.length < 4) return '****';
  return mobile.slice(0, 2) + 'XXXXXX' + mobile.slice(-2);
};

export type SMSEvent =
  | 'order_placed'
  | 'order_shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_approved'
  | 'return_rejected';

interface SMSParams {
  customerName: string;
  mobile: string;
  orderId: string;
  amount?: number;
  expectedDate?: string;
  isOnlinePayment?: boolean;
}

const SMS_TEMPLATES: Record<SMSEvent, (p: SMSParams) => string> = {
  order_placed: (p) =>
    `Hi ${p.customerName}, your order #${p.orderId} has been placed! Total: Rs.${p.amount?.toLocaleString()}. Expected delivery by ${p.expectedDate || 'N/A'}. Thank you for shopping with NC Techvastra.`,
  order_shipped: (p) =>
    `Your order #${p.orderId} has been shipped and is on its way! Expected delivery: ${p.expectedDate || 'N/A'}. NC Techvastra.`,
  out_for_delivery: (p) =>
    `Your order #${p.orderId} is out for delivery today. Our delivery partner will reach you shortly. NC Techvastra.`,
  delivered: (p) =>
    `Your order #${p.orderId} has been delivered. We hope you love it! Shop again at NC Techvastra.`,
  cancelled: (p) =>
    `Your order #${p.orderId} has been cancelled.${p.isOnlinePayment ? ` A refund of Rs.${p.amount?.toLocaleString()} has been initiated and will reach you in 5-7 business days.` : ''} NC Techvastra.`,
  return_approved: (p) =>
    `Your return for order #${p.orderId} has been approved. A refund of Rs.${p.amount?.toLocaleString()} has been initiated. NC Techvastra.`,
  return_rejected: (p) =>
    `Your return request for order #${p.orderId} has been reviewed. Unfortunately it could not be approved. Please contact our support for assistance. NC Techvastra.`,
};

/**
 * Send simulated SMS notification.
 * Never blocks business operations — failures are logged silently.
 */
export const sendSMS = (event: SMSEvent, params: SMSParams): void => {
  try {
    const message = SMS_TEMPLATES[event](params);
    const masked = maskMobile(params.mobile);

    // Log with masked mobile
    console.log(`[SMS → ${masked}] ${message}`);

    // Show in-app simulation toast
    toast.info(`📱 SMS to ${masked}`, {
      description: message,
      duration: 5000,
    });
  } catch (error) {
    // SMS failure must never block business operations
    console.error('[SMS Error] Failed to send SMS, operation continues:', error);
  }
};
