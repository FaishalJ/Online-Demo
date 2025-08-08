import { sql } from 'drizzle-orm';
import { pgTable, varchar, text, timestamp, pgEnum } from "drizzle-orm/pg-core";

// Wishlist table
export const wishlistItems = pgTable("wishlist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  productId: varchar("product_id").notNull(),
  notes: text("notes"),
  priority: varchar("priority", { length: 10 }).default('medium'),
  addedAt: timestamp("added_at").defaultNow(),
});

// Bulk orders table
export const bulkOrders = pgTable("bulk_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  projectName: varchar("project_name", { length: 200 }).notNull(),
  customerName: varchar("customer_name", { length: 200 }).notNull(),
  deliveryDate: timestamp("delivery_date"),
  deliveryAddress: text("delivery_address"),
  specialInstructions: text("special_instructions"),
  priority: varchar("priority", { length: 20 }).default('standard'),
  status: varchar("status", { length: 20 }).default('pending'),
  total: varchar("total").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bulk order items
export const bulkOrderItems = pgTable("bulk_order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bulkOrderId: varchar("bulk_order_id").notNull(),
  productId: varchar("product_id").notNull(),
  quantity: varchar("quantity").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});