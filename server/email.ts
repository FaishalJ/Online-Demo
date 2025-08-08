import nodemailer from 'nodemailer';
import type { Product, Order, User } from '@shared/schema';

// Email configuration
const createTransporter = () => {
  // Use environment variables for email configuration
  const emailConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  };

  // For development, use ethereal email if no SMTP credentials are provided
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('No SMTP credentials provided. Email notifications will be logged to console.');
    return null;
  }

  return nodemailer.createTransport(emailConfig);
};

// Email templates
const emailTemplates = {
  orderConfirmation: (order: any, user: User) => ({
    subject: `Order Confirmation #${order.id} - HVAC Pro Shop`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .order-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Confirmed!</h1>
            <p>Thank you for your order, ${user.firstName || 'Valued Customer'}!</p>
          </div>
          <div class="content">
            <div class="order-details">
              <h3>Order Details</h3>
              <p><strong>Order ID:</strong> #${order.id}</p>
              <p><strong>Order Date:</strong> ${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}</p>
              <p><strong>Total Amount:</strong> $${(() => {
                const amount = order.total || order.totalAmount || 0;
                return typeof amount === 'string' ? parseFloat(amount).toFixed(2) : Number(amount).toFixed(2);
              })()}</p>
              <p><strong>Status:</strong> ${order.status}</p>
            </div>
            <div class="order-details">
              <h3>Customer Information</h3>
              <p><strong>Name:</strong> ${user.firstName} ${user.lastName || ''}</p>
              <p><strong>Email:</strong> ${user.email}</p>
            </div>
            <p>We'll send you another email when your order ships. You can track your order status in your account dashboard.</p>
            <a href="${process.env.FRONTEND_URL || 'https://your-app.replit.app'}/orders" class="button">View Order Details</a>
          </div>
          <div class="footer">
            <p>HVAC Pro Shop - Your trusted partner for HVAC equipment and parts</p>
            <p>If you have any questions, contact us at support@hvacproshop.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  orderStatusUpdate: (order: any, user: User, newStatus: string) => ({
    subject: `Order #${order.id} Status Update - ${newStatus}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Status Update</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #16a34a; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .status-update { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #16a34a; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Status Update</h1>
            <p>Your order #${order.id} has been updated</p>
          </div>
          <div class="content">
            <div class="status-update">
              <h3>Status Changed to: ${newStatus}</h3>
              <p><strong>Order ID:</strong> #${order.id}</p>
              <p><strong>Updated:</strong> ${new Date().toLocaleDateString()}</p>
              ${newStatus === 'shipped' ? '<p>Your order is now on its way! You should receive it within 3-5 business days.</p>' : ''}
              ${newStatus === 'delivered' ? '<p>Your order has been delivered! We hope you\'re satisfied with your HVAC equipment.</p>' : ''}
            </div>
            <a href="${process.env.FRONTEND_URL || 'https://your-app.replit.app'}/orders" class="button">Track Your Order</a>
          </div>
          <div class="footer">
            <p>HVAC Pro Shop - Your trusted partner for HVAC equipment and parts</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  stockAlert: (product: Product, currentStock: number, reorderLevel: number) => ({
    subject: `🚨 Low Stock Alert: ${product.name}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Low Stock Alert</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .alert-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #dc2626; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Low Stock Alert</h1>
            <p>Immediate attention required for inventory management</p>
          </div>
          <div class="content">
            <div class="alert-details">
              <h3>${product.name}</h3>
              <p><strong>Product ID:</strong> ${product.id}</p>
              <p><strong>Current Stock:</strong> ${currentStock} units</p>
              <p><strong>Reorder Level:</strong> ${reorderLevel} units</p>
              <p><strong>Category:</strong> ${product.categoryId}</p>
              <p><strong>Price:</strong> $${typeof product.price === 'string' ? parseFloat(product.price).toFixed(2) : parseFloat(String(product.price)).toFixed(2)}</p>
            </div>
            <p><strong>Action Required:</strong> This product has fallen below the reorder threshold. Consider restocking to avoid stockouts.</p>
            <a href="${process.env.FRONTEND_URL || 'https://your-app.replit.app'}/admin-dashboard?tab=inventory" class="button">Manage Inventory</a>
          </div>
          <div class="footer">
            <p>HVAC Pro Shop - Inventory Management System</p>
            <p>This is an automated alert. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  bulkOrderConfirmation: (orderData: any, user: User) => ({
    subject: `Bulk Order Confirmation - ${orderData.projectName}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Bulk Order Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #7c3aed; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .order-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .button { background: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Bulk Order Received</h1>
            <p>We're processing your bulk order request</p>
          </div>
          <div class="content">
            <div class="order-details">
              <h3>Project: ${orderData.projectName}</h3>
              <p><strong>Customer:</strong> ${orderData.customerName}</p>
              <p><strong>Company:</strong> ${orderData.customerCompany || 'N/A'}</p>
              <p><strong>Delivery Priority:</strong> ${orderData.priority}</p>
              <p><strong>Requested Delivery:</strong> ${orderData.deliveryDate}</p>
              <p><strong>Total Items:</strong> ${orderData.items?.length || 0}</p>
            </div>
            <p>Our sales team will review your bulk order and contact you within 24 hours with pricing and availability details.</p>
            <a href="${process.env.FRONTEND_URL || 'https://your-app.replit.app'}/bulk-order" class="button">View Bulk Orders</a>
          </div>
          <div class="footer">
            <p>HVAC Pro Shop - Bulk Order Processing</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Email service functions
export const emailService = {
  async sendOrderConfirmation(order: any, user: User): Promise<boolean> {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Order Confirmation Email (Console Mode):');
      console.log(`To: ${user.email}`);
      console.log(`Order ID: #${order.id}`);
      const amount = order.total || order.totalAmount || 0;
      const displayAmount = typeof amount === 'string' ? amount : amount.toFixed(2);
      console.log(`Amount: $${displayAmount}`);
      return true;
    }

    try {
      const template = emailTemplates.orderConfirmation(order, user);
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"HVAC Pro Shop" <noreply@hvacproshop.com>',
        to: user.email || '',
        subject: template.subject,
        html: template.html,
      });

      console.log(`✅ Order confirmation email sent to ${user.email} for order #${order.id}`);
      return true;
    } catch (error) {
      console.error('❌ Failed to send order confirmation email:', error);
      return false;
    }
  },

  async sendOrderStatusUpdate(order: any, user: User, newStatus: string): Promise<boolean> {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Order Status Update Email (Console Mode):');
      console.log(`To: ${user.email}`);
      console.log(`Order ID: #${order.id}`);
      console.log(`New Status: ${newStatus}`);
      return true;
    }

    try {
      const template = emailTemplates.orderStatusUpdate(order, user, newStatus);
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"HVAC Pro Shop" <noreply@hvacproshop.com>',
        to: user.email || '',
        subject: template.subject,
        html: template.html,
      });

      console.log(`✅ Order status update email sent to ${user.email} for order #${order.id} (${newStatus})`);
      return true;
    } catch (error) {
      console.error('❌ Failed to send order status update email:', error);
      return false;
    }
  },

  async sendStockAlert(product: Product, currentStock: number, reorderLevel: number = 10): Promise<boolean> {
    const transporter = createTransporter();
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@hvacproshop.com';
    
    if (!transporter) {
      console.log('📧 Stock Alert Email (Console Mode):');
      console.log(`To: ${adminEmail}`);
      console.log(`Product: ${product.name}`);
      console.log(`Current Stock: ${currentStock}`);
      console.log(`Reorder Level: ${reorderLevel}`);
      return true;
    }

    try {
      const template = emailTemplates.stockAlert(product, currentStock, reorderLevel);
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"HVAC Pro Shop" <noreply@hvacproshop.com>',
        to: adminEmail,
        subject: template.subject,
        html: template.html,
      });

      console.log(`✅ Stock alert email sent for product: ${product.name} (${currentStock} units)`);
      return true;
    } catch (error) {
      console.error('❌ Failed to send stock alert email:', error);
      return false;
    }
  },

  async sendBulkOrderConfirmation(orderData: any, user: User): Promise<boolean> {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Bulk Order Confirmation Email (Console Mode):');
      console.log(`To: ${user.email}`);
      console.log(`Project: ${orderData.projectName}`);
      console.log(`Customer: ${orderData.customerName}`);
      return true;
    }

    try {
      const template = emailTemplates.bulkOrderConfirmation(orderData, user);
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"HVAC Pro Shop" <noreply@hvacproshop.com>',
        to: user.email || '',
        subject: template.subject,
        html: template.html,
      });

      console.log(`✅ Bulk order confirmation email sent to ${user.email} for project: ${orderData.projectName}`);
      return true;
    } catch (error) {
      console.error('❌ Failed to send bulk order confirmation email:', error);
      return false;
    }
  },

  // Utility function to check if product needs reorder alert
  checkStockLevel(currentStock: number, reorderLevel: number = 10): boolean {
    return currentStock <= reorderLevel;
  },

  // Send welcome email for new users
  async sendWelcomeEmail(user: User): Promise<boolean> {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Welcome Email (Console Mode):');
      console.log(`To: ${user.email}`);
      console.log(`Name: ${user.firstName} ${user.lastName || ''}`);
      return true;
    }

    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"HVAC Pro Shop" <noreply@hvacproshop.com>',
        to: user.email || '',
        subject: 'Welcome to HVAC Pro Shop!',
        html: `
          <h2>Welcome to HVAC Pro Shop, ${user.firstName}!</h2>
          <p>Thank you for joining our professional HVAC equipment marketplace.</p>
          <p>You now have access to:</p>
          <ul>
            <li>Professional-grade HVAC equipment</li>
            <li>Bulk ordering for large projects</li>
            <li>Product comparison tools</li>
            <li>Wishlist and collaboration features</li>
          </ul>
          <p>Start browsing our catalog at <a href="${process.env.FRONTEND_URL || 'https://your-app.replit.app'}/products">HVAC Pro Shop</a></p>
        `
      });

      console.log(`✅ Welcome email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('❌ Failed to send welcome email:', error);
      return false;
    }
  }
};