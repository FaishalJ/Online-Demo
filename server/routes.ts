import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import Stripe from "stripe";
import { emailService } from "./email";
import { aiService } from "./ai";

// Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});
import { insertCategorySchema, insertProductSchema, insertCartItemSchema, insertProductReviewSchema } from "@shared/schema";
import { z } from "zod";
import { like, and, gte, lte, desc, eq, sql, inArray } from "drizzle-orm";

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

  // Update order status
  app.put('/api/orders/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { status } = req.body;
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status. Must be one of: " + validStatuses.join(', ') });
      }

      await storage.updateOrderStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Bulk product import/export routes
  app.post('/api/products/bulk-import', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { csvContent } = req.body;
      if (!csvContent) {
        return res.status(400).json({ message: "CSV content is required" });
      }

      // Parse CSV content
      const lines = csvContent.trim().split('\n');
      const header = lines[0].split(',').map((h: string) => h.replace(/"/g, '').trim());
      
      const expectedHeaders = ['name', 'sku', 'price', 'categoryId', 'brand', 'stockQuantity', 'description'];
      const isValidFormat = expectedHeaders.every(h => header.includes(h));
      
      if (!isValidFormat) {
        return res.status(400).json({ 
          message: "Invalid CSV format", 
          expected: expectedHeaders,
          received: header 
        });
      }

      let processed = 0;
      const errors: string[] = [];

      // Process each row (skip header)
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;

        try {
          // Simple CSV parsing (handles quotes)
          const values = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
          const cleanValues = values.map(v => v.replace(/^"|"$/g, '').trim());

          if (cleanValues.length < expectedHeaders.length) {
            errors.push(`Row ${i + 1}: Insufficient columns`);
            continue;
          }

          const productData = {
            name: cleanValues[0],
            sku: cleanValues[1],
            price: cleanValues[2],
            categoryId: cleanValues[3],
            brand: cleanValues[4] || null,
            stockQuantity: parseInt(cleanValues[5]) || 0,
            description: cleanValues[6] || null,
            isActive: true,
          };

          // Validate required fields
          if (!productData.name || !productData.sku || !productData.price) {
            errors.push(`Row ${i + 1}: Missing required fields (name, sku, price)`);
            continue;
          }

          // Check if SKU already exists
          const existingProducts = await storage.getProducts({});
          const existingSku = existingProducts.find(p => p.sku === productData.sku);
          if (existingSku) {
            errors.push(`Row ${i + 1}: SKU '${productData.sku}' already exists`);
            continue;
          }

          await storage.createProduct(productData);
          processed++;
        } catch (error) {
          errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Processing error'}`);
        }
      }

      res.json({
        success: processed > 0,
        message: `Import completed. ${processed} products created.`,
        processed,
        errors: errors.slice(0, 10) // Limit to first 10 errors
      });
    } catch (error) {
      console.error("Error importing products:", error);
      res.status(500).json({ message: "Failed to import products" });
    }
  });

  app.get('/api/products/export', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const products = await storage.getProducts({});
      
      // Create CSV content
      const headers = ['name', 'sku', 'price', 'categoryId', 'brand', 'stockQuantity', 'description'];
      const csvLines = [headers.join(',')];

      products.forEach(product => {
        const row = [
          `"${product.name || ''}"`,
          `"${product.sku || ''}"`,
          `"${product.price || ''}"`,
          `"${product.categoryId || ''}"`,
          `"${product.brand || ''}"`,
          `"${product.stockQuantity || 0}"`,
          `"${product.description || ''}"`
        ];
        csvLines.push(row.join(','));
      });

      const csvContent = csvLines.join('\n');

      res.json({
        csv: csvContent,
        count: products.length
      });
    } catch (error) {
      console.error("Error exporting products:", error);
      res.status(500).json({ message: "Failed to export products" });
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

  // AI and advanced search routes
  app.get('/api/ai/search-suggestions', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter required" });
      }
      
      const suggestions = await aiService.getSearchSuggestions(query);
      res.json({ suggestions });
    } catch (error) {
      console.error("Error getting search suggestions:", error);
      res.status(500).json({ message: "Failed to get suggestions" });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, context } = req.body;
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      const response = await aiService.getChatResponse(message, context);
      res.json(response);
    } catch (error) {
      console.error("Error processing chat:", error);
      res.status(500).json({ message: "Failed to process chat" });
    }
  });

  app.get('/api/ai/recommendations/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.params.userId;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const recommendations = await aiService.getPersonalizedRecommendations(userId, limit);
      res.json(recommendations);
    } catch (error) {
      console.error("Error getting recommendations:", error);
      res.status(500).json({ message: "Failed to get recommendations" });
    }
  });

  app.post('/api/ai/compare', async (req, res) => {
    try {
      const { productIds } = req.body;
      if (!productIds || !Array.isArray(productIds)) {
        return res.status(400).json({ message: "Product IDs array required" });
      }
      
      const comparison = await aiService.compareProducts(productIds);
      res.json({ comparison });
    } catch (error) {
      console.error("Error comparing products:", error);
      res.status(500).json({ message: "Failed to compare products" });
    }
  });

  // Advanced search route
  app.get('/api/search/products', async (req, res) => {
    try {
      const {
        q: query,
        categoryId,
        brands,
        minPrice,
        maxPrice,
        inStock,
        sortBy = 'relevance'
      } = req.query;

      // Get all products and filter manually
      const allProducts = await storage.getProducts();
      let filteredProducts = allProducts.filter(p => p.isActive);
      
      // Text search
      if (query) {
        const searchTerm = (query as string).toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(searchTerm) ||
          (p.description && p.description.toLowerCase().includes(searchTerm))
        );
      }
      
      // Category filter
      if (categoryId) {
        filteredProducts = filteredProducts.filter(p => p.categoryId === categoryId);
      }
      
      // Brand filter
      if (brands) {
        const brandList = (brands as string).split(',');
        filteredProducts = filteredProducts.filter(p => 
          p.brand && brandList.includes(p.brand)
        );
      }
      
      // Price range filters
      if (minPrice) {
        filteredProducts = filteredProducts.filter(p => 
          parseFloat(p.price) >= parseFloat(minPrice as string)
        );
      }
      
      if (maxPrice) {
        filteredProducts = filteredProducts.filter(p => 
          parseFloat(p.price) <= parseFloat(maxPrice as string)
        );
      }
      
      // Stock filter
      if (inStock === 'true') {
        filteredProducts = filteredProducts.filter(p => p.stockQuantity > 0);
      }
      
      // Sort results
      switch (sortBy) {
        case 'price-low':
          filteredProducts.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
          break;
        case 'price-high':
          filteredProducts.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
          break;
        case 'newest':
          filteredProducts.sort((a, b) => 
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
          );
          break;
      }

      res.json({ products: filteredProducts.slice(0, 50) });
    } catch (error) {
      console.error("Error searching products:", error);
      res.status(500).json({ message: "Failed to search products" });
    }
  });

  // Brand routes
  app.get('/api/search/brands', async (req, res) => {
    try {
      // Simplified approach - get brands from existing products
      const products = await storage.getProducts();
      const brands = [...new Set(products
        .filter(p => p.isActive && p.brand)
        .map(p => p.brand!)
      )];
      res.json(brands);
    } catch (error) {
      console.error("Error fetching brands:", error);
      res.status(500).json({ message: "Failed to fetch brands" });
    }
  });

  // Review routes
  app.get('/api/products/:productId/reviews', async (req, res) => {
    try {
      const { productId } = req.params;
      const reviews = await storage.getProductReviews(productId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.get('/api/products/:productId/reviews/stats', async (req, res) => {
    try {
      const { productId } = req.params;
      const stats = await storage.getReviewStats(productId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching review stats:", error);
      res.status(500).json({ message: "Failed to fetch review stats" });
    }
  });

  app.get('/api/products/:productId/reviews/analysis', async (req, res) => {
    try {
      const { productId } = req.params;
      const analysis = await aiService.analyzeProductReviews(productId);
      res.json({ analysis });
    } catch (error) {
      console.error("Error analyzing reviews:", error);
      res.status(500).json({ message: "Failed to analyze reviews" });
    }
  });

  app.post('/api/products/:productId/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const { productId } = req.params;
      const userId = req.user.claims.sub;
      
      const reviewData = insertProductReviewSchema.parse({
        ...req.body,
        productId,
        userId,
      });

      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.post('/api/reviews/:reviewId/helpful', isAuthenticated, async (req: any, res) => {
    try {
      const { reviewId } = req.params;
      const userId = req.user.claims.sub;
      
      const voted = await storage.toggleReviewHelpful(reviewId, userId);
      res.json({ voted });
    } catch (error) {
      console.error("Error voting on review:", error);
      res.status(500).json({ message: "Failed to vote on review" });
    }
  });

  // Analytics routes
  app.post('/api/analytics/search', async (req, res) => {
    try {
      const searchData = req.body;
      await storage.recordSearch(searchData);
      res.json({ success: true });
    } catch (error) {
      console.error("Error recording search:", error);
      res.status(500).json({ message: "Failed to record search" });
    }
  });

  app.post('/api/analytics/product-view', async (req, res) => {
    try {
      const viewData = req.body;
      await storage.recordProductView(viewData);
      res.json({ success: true });
    } catch (error) {
      console.error("Error recording product view:", error);
      res.status(500).json({ message: "Failed to record product view" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", isAuthenticated, async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({ 
          error: "Invalid amount. Amount must be a positive number." 
        });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId: (req.user as any)?.claims?.sub || 'anonymous'
        }
      });
      
      res.json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      });
    } catch (error: any) {
      console.error("Stripe payment intent error:", error);
      res.status(500).json({ 
        error: "Error creating payment intent: " + error.message 
      });
    }
  });

  app.post("/api/confirm-payment", isAuthenticated, async (req, res) => {
    try {
      const { paymentIntentId, orderId } = req.body;
      
      if (!paymentIntentId || !orderId) {
        return res.status(400).json({ 
          error: "Payment intent ID and order ID are required" 
        });
      }

      // Verify payment intent with Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === 'succeeded') {
        // Update order status to paid
        await storage.updateOrderStatus(orderId, 'paid');
        
        res.json({ 
          success: true, 
          paymentStatus: paymentIntent.status,
          orderId: orderId
        });
      } else {
        res.json({ 
          success: false, 
          paymentStatus: paymentIntent.status 
        });
      }
    } catch (error: any) {
      console.error("Payment confirmation error:", error);
      res.status(500).json({ 
        error: "Error confirming payment: " + error.message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
