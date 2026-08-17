const nodemailer = require('nodemailer');

const isMailConfigured =
  process.env.EMAIL_HOST &&
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASSWORD;

let transporter = null;

if (isMailConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  console.log('Nodemailer SMTP Transporter Initialized.');
} else {
  console.warn('Nodemailer credentials missing. Email receipts will output to the server terminal log.');
}

/**
 * Sends a HTML order receipt email to the customer.
 * @param {string} to - Customer email address
 * @param {string} customerName - Customer name
 * @param {object} order - Order document details
 * @param {object} store - Store tenant details
 */
const sendReceiptEmail = async (to, customerName, order, store) => {
  const primaryColor = store.theme?.primaryColor || '#4f46e5';
  
  const itemsHtml = order.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px;">${item.name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; text-align: right; font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  const emailHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f8fafc; padding: 40px 10px; color: #1e293b;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
        
        <!-- Header Banner -->
        <div style="background-color: ${primaryColor}; padding: 30px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${store.name}</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.85;">Thank you for your order!</p>
        </div>
        
        <!-- Content Body -->
        <div style="padding: 30px;">
          <p style="font-size: 16px; font-weight: 600; margin-top: 0;">Hi ${customerName},</p>
          <p style="font-size: 14px; color: #64748b; line-height: 1.5;">We've received your payment and are prepping your items. Below is your order confirmation receipt.</p>
          
          <!-- Order ID & Details -->
          <div style="background-color: #f1f5f9; border-radius: 8px; padding: 15px; margin: 25px 0; font-size: 12px; line-height: 1.6;">
            <div><strong>Order ID:</strong> <span style="font-family: monospace;">${order._id}</span></div>
            <div><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</div>
            <div><strong>Payment Status:</strong> <span style="color: #10b981; font-weight: bold;">PAID</span></div>
          </div>
          
          <!-- Items Table -->
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
            <thead>
              <tr style="background-color: #f8fafc;">
                <th style="padding: 12px; text-align: left; font-size: 11px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0;">Item</th>
                <th style="padding: 12px; text-align: center; font-size: 11px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0;">Qty</th>
                <th style="padding: 12px; text-align: right; font-size: 11px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td colspan="2" style="padding: 15px 12px 12px 12px; text-align: right; font-size: 14px; font-weight: bold; color: #64748b;">Subtotal:</td>
                <td style="padding: 15px 12px 12px 12px; text-align: right; font-size: 16px; font-weight: 800; color: #1e293b;">$${order.totalAmount.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <!-- Shipping Details -->
          <div style="border-top: 1px solid #e2e8f0; padding-top: 25px;">
            <h3 style="font-size: 14px; margin-top: 0; margin-bottom: 10px; color: #1e293b;">Shipping Address:</h3>
            <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0;">
              ${order.shippingAddress.addressLine1}<br />
              ${order.shippingAddress.addressLine2 ? `${order.shippingAddress.addressLine2}<br />` : ''}
              ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br />
              ${order.shippingAddress.country}
            </p>
          </div>
          
        </div>
        
        <!-- Footer -->
        <div style="background-color: #f8fafc; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
          <p style="margin: 0;">If you have any questions, please contact support at ${store.name}.</p>
          <p style="margin: 5px 0 0 0;">Powered by Zaalima SaaS Engine</p>
        </div>
        
      </div>
    </div>
  `;

  if (isMailConfigured) {
    try {
      await transporter.sendMail({
        from: `"${store.name}" <${process.env.EMAIL_USER}>`,
        to,
        subject: `Order Confirmation Receipt - ${store.name}`,
        html: emailHtml,
      });
      console.log(`[Email] Receipt email sent successfully to: ${to}`);
    } catch (error) {
      console.error('[Email] Failed to send receipt email via SMTP:', error);
    }
  } else {
    // Console log output for local testing
    console.log(`
================================================================================
[MOCK EMAIL RECEIPT OUTBOX]
To: ${to}
From: "${store.name}"
Subject: Order Confirmation Receipt - ${store.name}
--------------------------------------------------------------------------------
${emailHtml.replace(/<[^>]*>/g, '').replace(/\n\s*\n/g, '\n').trim()}
================================================================================
`);
  }
};

module.exports = { sendReceiptEmail };
