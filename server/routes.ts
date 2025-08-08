import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { emailService } from "./email";
import { insertCategorySchema, insertProductSchema, insertCartItemSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Category routes
  app.get('/api/categories', async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post('/api/categories', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid category data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const { categoryId, search, limit, offset } = req.query;
      const filters = {
        categoryId: categoryId as string,
        search: search as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      };
      
      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put('/api/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const productData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, productData);
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete('/api/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      await storage.deleteProduct(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Cart routes
  app.get('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItems = await storage.getCartItems(userId);
      res.json(cartItems);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cartItemData = insertCartItemSchema.parse({ ...req.body, userId });
      const cartItem = await storage.addToCart(cartItemData);
      res.status(201).json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid cart item data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.put('/api/cart/:productId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { quantity } = req.body;
      
      if (!quantity || quantity < 1) {
        return res.status(400).json({ message: "Quantity must be at least 1" });
      }

      const cartItem = await storage.updateCartItem(userId, req.params.productId, quantity);
      res.json(cartItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete('/api/cart/:productId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeFromCart(userId, req.params.productId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete('/api/cart', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearCart(userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Analytics endpoints
  app.get("/api/analytics/dashboard/:timeRange?", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const timeRange = req.params.timeRange || '30';
      
      // Mock analytics data for demo
      const mockData = {
        totalRevenue: 125680.50,
        revenueChange: 12.5,
        totalOrders: 348,
        ordersChange: 8.2,
        totalCustomers: 234,
        customersChange: 15.1,
        averageOrderValue: 360.34,
        aovChange: 4.7
      };
      
      res.json(mockData);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Inventory endpoints
  app.get("/api/inventory", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      res.json([]);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  app.post("/api/inventory/:productId/stock", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { productId } = req.params;
      const { quantity, operation } = req.body;
      
      // Get product for stock alert checking
      const products = await storage.getProducts({});
      const product = products.find(p => p.id === productId) || null;
      if (product) {
        // Note: Stock field will be added to schema in future updates
        let newStock = 20; // Mock current stock
        if (operation === 'add') {
          newStock += parseInt(quantity);
        } else if (operation === 'subtract') {
          newStock -= parseInt(quantity);
        } else if (operation === 'set') {
          newStock = parseInt(quantity);
        }
        
        // Check if stock level is low after update
        if (emailService.checkStockLevel(newStock)) {
          await emailService.sendStockAlert(product, newStock);
        }
      }
      
      console.log(`Stock update for ${productId}: ${operation} ${quantity}`);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating stock:", error);
      res.status(500).json({ error: "Failed to update stock" });
    }
  });

  // Service ticket endpoints
  app.get("/api/service-tickets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      res.json([]);
    } catch (error) {
      console.error("Error fetching service tickets:", error);
      res.status(500).json({ error: "Failed to fetch service tickets" });
    }
  });

  app.post("/api/service-tickets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ticketData = req.body;
      
      console.log('Creating service ticket:', ticketData);
      const ticketId = 'SRV-' + Date.now();
      res.json({ success: true, id: ticketId });
    } catch (error) {
      console.error("Error creating service ticket:", error);
      res.status(500).json({ error: "Failed to create service ticket" });
    }
  });

  // Customer management endpoints
  app.get("/api/customers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      res.json([]);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customerData = req.body;
      
      console.log('Creating customer:', customerData);
      const customerId = 'CUST-' + Date.now();
      res.json({ success: true, id: customerId });
    } catch (error) {
      console.error("Error creating customer:", error);
      res.status(500).json({ error: "Failed to create customer" });
    }
  });

  // Quote generation endpoints
  app.post("/api/quotes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quoteData = req.body;
      
      console.log('Generating quote:', quoteData);
      const quoteId = 'QTE-' + Date.now();
      res.json({ success: true, id: quoteId });
    } catch (error) {
      console.error("Error generating quote:", error);
      res.status(500).json({ error: "Failed to generate quote" });
    }
  });

  // Email preference endpoints
  app.get("/api/user/email-preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Return default preferences for now
      const defaultPreferences = {
        orderConfirmations: true,
        orderStatusUpdates: true,
        stockAlerts: false,
        promotionalEmails: false,
        bulkOrderUpdates: true,
        systemNotifications: true,
      };
      
      res.json(defaultPreferences);
    } catch (error) {
      console.error("Error fetching email preferences:", error);
      res.status(500).json({ error: "Failed to fetch email preferences" });
    }
  });

  app.post("/api/user/email-preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = req.body;
      
      console.log('Updating email preferences for user:', userId, preferences);
      // In a real implementation, save to database
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating email preferences:", error);
      res.status(500).json({ error: "Failed to update email preferences" });
    }
  });

  // Test email endpoints
  app.post("/api/test-email", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type } = req.body;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let success = false;
      switch (type) {
        case 'welcome':
          success = await emailService.sendWelcomeEmail(user);
          break;
        case 'order':
          const mockOrder = {
            id: 'TEST-' + Date.now(),
            totalAmount: 299.99,
            status: 'confirmed',
            createdAt: new Date(),
          };
          success = await emailService.sendOrderConfirmation(mockOrder, user);
          break;
        case 'stock':
          const mockProduct = {
            id: 'prod-test',
            name: 'Test HVAC Unit',
            price: '1299.99',
            categoryId: 'hvac-units',
            stock: 2,
          };
          success = await emailService.sendStockAlert(mockProduct as any, 2);
          break;
        default:
          return res.status(400).json({ error: "Invalid email type" });
      }

      res.json({ success, message: success ? 'Test email sent' : 'Email sending failed' });
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({ error: "Failed to send test email" });
    }
  });

  // Wishlist endpoints
  app.get("/api/wishlist", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      res.json([]);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ error: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/wishlist", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { productId, notes, priority } = req.body;
      res.json({ success: true, message: 'Added to wishlist' });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ error: "Failed to add to wishlist" });
    }
  });

  // Bulk order endpoints
  app.post("/api/orders/bulk", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orderData = req.body;
      
      // Get user information for email notification
      const user = await storage.getUser(userId);
      if (user) {
        // Send bulk order confirmation email
        await emailService.sendBulkOrderConfirmation(orderData, user);
      }
      
      console.log('Creating bulk order for user:', userId, 'with data:', orderData);
      res.json({ success: true, orderId: 'bulk-' + Date.now() });
    } catch (error) {
      console.error("Error creating bulk order:", error);
      res.status(500).json({ error: "Failed to create bulk order" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Admin can see all orders, users can only see their own
      const orders = await storage.getOrders(user?.role === 'admin' ? undefined : userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { shippingAddress } = req.body;
      
      // Get cart items
      const cartItems = await storage.getCartItems(userId);
      if (cartItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }

      // Calculate totals
      const subtotal = cartItems.reduce((sum, item) => 
        sum + parseFloat(item.product.price) * item.quantity, 0);
      const tax = subtotal * 0.08; // 8% tax
      const total = subtotal + tax;

      // Create order
      const orderData = {
        userId,
        status: 'pending',
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        shippingAddress,
      };

      const orderItems = cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
      }));

      const order = await storage.createOrder(orderData, orderItems);
      
      // Get user information for email notification
      const user = await storage.getUser(userId);
      if (user) {
        // Send order confirmation email (don't let email failures break order creation)
        try {
          await emailService.sendOrderConfirmation(order, user);
        } catch (emailError) {
          console.error('Email notification failed, but order was created:', emailError);
        }
      }

      // Check stock levels and send alerts if needed
      try {
        for (const item of cartItems) {
          const product = item.product;
          // Note: Stock tracking will be enhanced in future updates
          // For now, we'll use a mock stock level for demonstration
          const mockStock = Math.floor(Math.random() * 50) + 1;
          if (emailService.checkStockLevel(mockStock)) {
            await emailService.sendStockAlert(product, mockStock);
          }
        }
      } catch (emailError) {
        console.error('Stock alert email failed:', emailError);
      }
      
      // Clear cart after successful order
      await storage.clearCart(userId);
      
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Admin stats route
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const [allProducts, allOrders, lowStockProducts] = await Promise.all([
        storage.getProducts(),
        storage.getOrders(),
        storage.getProductsWithLowStock(10),
      ]);

      const pendingOrders = allOrders.filter(order => order.status === 'pending');
      const monthlyRevenue = allOrders
        .filter(order => {
          const orderDate = order.createdAt ? new Date(order.createdAt) : new Date();
          const now = new Date();
          return orderDate.getMonth() === now.getMonth() && 
                 orderDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, order) => sum + parseFloat(order.total), 0);

      const stats = {
        totalProducts: allProducts.length,
        activeOrders: pendingOrders.length,
        lowStockItems: lowStockProducts.length,
        monthlyRevenue,
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
