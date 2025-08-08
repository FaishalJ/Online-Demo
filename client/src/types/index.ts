import type { Product, Category, CartItem, User, Order } from "@shared/schema";

export type { Product, Category, CartItem, User, Order };

export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export interface ProductFilters {
  categoryId?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface AdminStats {
  totalProducts: number;
  activeOrders: number;
  lowStockItems: number;
  monthlyRevenue: number;
}

// Enhanced Product interface
export interface ProductWithBrand extends Product {
  brand?: string;
  sku?: string;
  features?: string[];
  specifications?: Record<string, any>;
}
