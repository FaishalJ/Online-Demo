import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import ProductForm from "@/components/admin/product-form";
import OrderDetailsDialog from "@/components/admin/order-details-dialog";
import BulkProductManager from "@/components/admin/bulk-product-manager";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product, Category, AdminStats } from "@/types";
import {
  Plus,
  Package,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  Edit,
  Trash2,
  Search,
  FileUp,
  Download,
  BarChart3,
  Users,
  Wrench,
  FileText,
  Building2,
  Mail,
  Clipboard,
  UserCheck,
  Phone,
  MapPin,
  Calendar,
  Star,
  MessageSquare,
  Settings,
  Database,
  Shield,
  Globe,
  Bell,
} from "lucide-react";

export default function Admin() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("analytics");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isOrderDetailsOpen, setIsOrderDetailsOpen] = useState(false);
  const [isBulkManagerOpen, setIsBulkManagerOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }

    if (user && user.role !== "admin") {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the admin panel.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      return;
    }
  }, [isAuthenticated, authLoading, user, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated && user?.role === "admin",
    retry: false,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<
    Product[]
  >({
    queryKey: ["/api/products"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<
    Category[]
  >({
    queryKey: ["/api/categories"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<any[]>({
    queryKey: ["/api/orders"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiRequest("DELETE", `/api/products/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Product deleted",
        description: "Product has been deleted successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }

      toast({
        title: "Error",
        description: "Failed to delete product. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Promote user to admin mutation
  const promoteUserMutation = useMutation({
    mutationFn: async (email: string) => {
      await apiRequest("POST", "/api/admin/promote-user", { email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "User promoted",
        description: "User has been promoted to admin successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }

      toast({
        title: "Error",
        description: "Failed to promote user. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update order status mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: string;
    }) => {
      await apiRequest("PUT", `/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Order updated",
        description: "Order status has been updated successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }

      toast({
        title: "Error",
        description: "Failed to update order status. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading || (isAuthenticated && !user)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-12 w-12 mb-4" />
                    <Skeleton className="h-6 w-24 mb-2" />
                    <Skeleton className="h-8 w-16" />
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null; // Will redirect via useEffect
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductFormOpen(true);
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsProductFormOpen(true);
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      deleteProductMutation.mutate(productId);
    }
  };

  const handleViewOrder = (order: any) => {
    setSelectedOrder(order);
    setIsOrderDetailsOpen(true);
  };

  const handleUpdateOrderStatus = (order: any) => {
    const newStatus = prompt(
      `Update status for order #${order.id.slice(-8)}?\n\nCurrent: ${order.status}\n\nEnter new status (pending, processing, shipped, delivered, cancelled):`,
    );

    if (
      newStatus &&
      ["pending", "processing", "shipped", "delivered", "cancelled"].includes(
        newStatus.toLowerCase(),
      )
    ) {
      updateOrderStatusMutation.mutate({
        orderId: order.id,
        status: newStatus.toLowerCase(),
      });
    } else if (newStatus) {
      toast({
        title: "Invalid Status",
        description:
          "Please enter a valid status: pending, processing, shipped, delivered, or cancelled",
        variant: "destructive",
      });
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || product.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1
            className="text-3xl font-bold text-gray-900"
            data-testid="admin-title"
          >
            Admin Dashboard
          </h1>
          <div className="flex items-center space-x-4">
            <span
              className="text-sm text-gray-600"
              data-testid="welcome-message"
            >
              Welcome back,{" "}
              <span className="font-medium">
                {user?.firstName || user?.email}
              </span>
            </span>
            <Dialog
              open={isProductFormOpen}
              onOpenChange={setIsProductFormOpen}
            >
              <DialogTrigger asChild>
                <Button
                  onClick={handleAddProduct}
                  data-testid="button-add-product"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle data-testid="product-form-title">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </DialogTitle>
                </DialogHeader>
                <ProductForm
                  product={editingProduct}
                  onSuccess={() => {
                    setIsProductFormOpen(false);
                    setEditingProduct(null);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Dashboard Stats*/}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="stat-total-products">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Products</p>
                  <p
                    className="text-2xl font-bold text-gray-900"
                    data-testid="text-total-products"
                  >
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      stats?.totalProducts || 0
                    )}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="text-primary text-xl" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-success text-sm font-medium">
                  Active products
                </span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-active-orders">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Orders</p>
                  <p
                    className="text-2xl font-bold text-gray-900"
                    data-testid="text-active-orders"
                  >
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      stats?.activeOrders || 0
                    )}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="text-success text-xl" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-success text-sm font-medium">
                  Pending orders
                </span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-low-stock">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Low Stock Items</p>
                  <p
                    className="text-2xl font-bold text-gray-900"
                    data-testid="text-low-stock"
                  >
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      stats?.lowStockItems || 0
                    )}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="text-accent text-xl" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-red-600 text-sm font-medium">
                  Requires attention
                </span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-revenue">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Monthly Revenue</p>
                  <p
                    className="text-2xl font-bold text-gray-900"
                    data-testid="text-revenue"
                  >
                    {statsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      `$${stats?.monthlyRevenue?.toLocaleString() || 0}`
                    )}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-purple-600 text-xl" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-success text-sm font-medium">
                  This month
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Management Tabs */}
        <Card>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <div className="border-b border-gray-200">
              <TabsList
                className="grid w-full grid-cols-8"
                data-testid="admin-tabs"
              >
                <TabsTrigger value="analytics" data-testid="tab-analytics">
                  Analytics
                </TabsTrigger>
                <TabsTrigger value="products" data-testid="tab-products">
                  Products
                </TabsTrigger>
                <TabsTrigger value="orders" data-testid="tab-orders">
                  Orders
                </TabsTrigger>
                <TabsTrigger value="inventory" data-testid="tab-inventory">
                  Inventory
                </TabsTrigger>
                <TabsTrigger value="customers" data-testid="tab-customers">
                  Customers
                </TabsTrigger>
                <TabsTrigger value="users" data-testid="tab-users">
                  Users
                </TabsTrigger>
                <TabsTrigger value="settings" data-testid="tab-settings">
                  Settings
                </TabsTrigger>
                <TabsTrigger value="email" data-testid="tab-email">
                  Email
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="p-6">
              <div className="space-y-6">
                <h2
                  className="text-xl font-semibold text-gray-900"
                  data-testid="analytics-title"
                >
                  Business Analytics
                </h2>

                {/* Analytics Cads */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Revenue Card */}
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Total Revenue</p>
                          <p className="text-2xl font-bold text-gray-900">
                            ${stats?.monthlyRevenue?.toLocaleString() || "0"}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                          <TrendingUp className="text-green-600 text-xl" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="text-green-600 text-sm font-medium">
                          +12.5% from last month
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Products Card */}
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Total Products
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {stats?.totalProducts || 0}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Package className="text-blue-600 text-xl" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="text-blue-600 text-sm font-medium">
                          Active inventory
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Orders Card */}
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Total Orders</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {orders.length || 0}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                          <ShoppingCart className="text-purple-600 text-xl" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="text-purple-600 text-sm font-medium">
                          All time
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Low Stock Alert */}
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Low Stock Items
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {stats?.lowStockItems || 0}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                          <AlertTriangle className="text-red-600 text-xl" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="text-red-600 text-sm font-medium">
                          Requires attention
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Orders */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {orders.slice(0, 5).map((order: any) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-4 border rounded-lg"
                          >
                            <div>
                              <p className="font-medium">
                                #{order.id.slice(-8)}
                              </p>
                              <p className="text-sm text-gray-600">
                                {order.user?.email || "Unknown"}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">
                                ${parseFloat(order.total).toFixed(2)}
                              </p>
                              <Badge variant="outline">{order.status}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Top Products */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Top Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {products.slice(0, 5).map((product: any) => (
                          <div
                            key={product.id}
                            className="flex items-center justify-between p-4 border rounded-lg"
                          >
                            <div className="flex items-center space-x-3">
                              <img
                                src={
                                  product.imageUrl ||
                                  "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48"
                                }
                                alt={product.name}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                              <div>
                                <p className="font-medium">{product.name}</p>
                                <p className="text-sm text-gray-600">
                                  {product.brand}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">
                                ${parseFloat(product.price).toFixed(2)}
                              </p>
                              <p className="text-sm text-gray-600">
                                Stock: {product.stockQuantity || 0}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Products Management Tab */}
            <TabsContent value="products" className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2
                  className="text-xl font-semibold text-gray-900"
                  data-testid="products-management-title"
                >
                  Product Management
                </h2>

                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                      data-testid="input-search-products"
                    />
                  </div>
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger
                      className="w-48"
                      data-testid="select-category-filter"
                    >
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsBulkManagerOpen(true)}
                    data-testid="button-bulk-actions"
                  >
                    <FileUp className="mr-2 h-4 w-4" />
                    Bulk Actions
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table data-testid="products-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productsLoading ? (
                      Array(5)
                        .fill(0)
                        .map((_, i) => (
                          <TableRow key={i}>
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <Skeleton className="h-12 w-12 rounded-lg" />
                                <div>
                                  <Skeleton className="h-4 w-32 mb-1" />
                                  <Skeleton className="h-3 w-20" />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-16" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-16" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-6 w-16 rounded-full" />
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-8" />
                                <Skeleton className="h-8 w-8" />
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                    ) : filteredProducts.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center py-8"
                          data-testid="no-products"
                        >
                          <p className="text-gray-500">No products found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProducts.map((product) => (
                        <TableRow
                          key={product.id}
                          data-testid={`product-row-${product.id}`}
                        >
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="h-12 w-12 rounded-lg overflow-hidden bg-gray-100">
                                <img
                                  src={
                                    product.imageUrl ||
                                    "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48"
                                  }
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                  data-testid={`img-product-${product.id}`}
                                />
                              </div>
                              <div>
                                <div
                                  className="font-medium text-gray-900"
                                  data-testid={`text-product-name-${product.id}`}
                                >
                                  {product.name}
                                </div>
                                <div
                                  className="text-sm text-gray-500"
                                  data-testid={`text-product-sku-${product.id}`}
                                >
                                  SKU: {product.sku}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell
                            data-testid={`text-product-category-${product.id}`}
                          >
                            {categories.find((c) => c.id === product.categoryId)
                              ?.name || product.categoryId}
                          </TableCell>
                          <TableCell
                            data-testid={`text-product-price-${product.id}`}
                          >
                            ${parseFloat(product.price).toFixed(2)}
                          </TableCell>
                          <TableCell
                            data-testid={`text-product-stock-${product.id}`}
                          >
                            {product.stockQuantity} units
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                product.isActive ? "default" : "secondary"
                              }
                              className={
                                product.isActive
                                  ? "bg-success hover:bg-success/80"
                                  : ""
                              }
                              data-testid={`badge-product-status-${product.id}`}
                            >
                              {product.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                                data-testid={`button-edit-${product.id}`}
                              >
                                <Edit className="h-4 w-4 text-primary" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                                disabled={deleteProductMutation.isPending}
                                data-testid={`button-delete-${product.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Orders Tab start here */}
            <TabsContent value="orders" className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2
                  className="text-xl font-semibold text-gray-900"
                  data-testid="orders-management-title"
                >
                  Order Management
                </h2>
                <div className="flex items-center space-x-4">
                  <Select defaultValue="all">
                    <SelectTrigger
                      className="w-48"
                      data-testid="select-order-status"
                    >
                      <SelectValue placeholder="Filter by Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table data-testid="orders-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ordersLoading ? (
                      Array(5)
                        .fill(0)
                        .map((_, i) => (
                          <TableRow key={i}>
                            <TableCell>
                              <Skeleton className="h-4 w-24" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-32" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-16" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-6 w-20 rounded-full" />
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-8" />
                                <Skeleton className="h-8 w-8" />
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                    ) : orders.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-8"
                          data-testid="no-orders"
                        >
                          <p className="text-gray-500">No orders found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      orders.map((order: any) => (
                        <TableRow
                          key={order.id}
                          data-testid={`order-row-${order.id}`}
                        >
                          <TableCell>
                            <span className="font-mono text-sm font-medium">
                              #{order.id.slice(-8)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">
                                {order.user?.email || "Unknown"}
                              </p>
                              <p className="text-sm text-gray-500">Customer</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(order.createdAt).toLocaleTimeString()}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">
                              {order.orderItems?.length || 0} items
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">
                              $
                              {typeof order.total === "string"
                                ? parseFloat(order.total).toFixed(2)
                                : order.total?.toFixed(2)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                order.status === "delivered"
                                  ? "default"
                                  : order.status === "shipped"
                                    ? "secondary"
                                    : order.status === "processing"
                                      ? "outline"
                                      : order.status === "cancelled"
                                        ? "destructive"
                                        : "outline"
                              }
                              data-testid={`order-status-${order.id}`}
                            >
                              {order.status || "pending"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewOrder(order)}
                                data-testid={`button-view-order-${order.id}`}
                              >
                                View
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUpdateOrderStatus(order)}
                                data-testid={`button-update-order-${order.id}`}
                              >
                                Update
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Inventory Tab start here */}
            <TabsContent value="inventory" className="p-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2
                    className="text-xl font-semibold text-gray-900"
                    data-testid="inventory-management-title"
                  >
                    Inventory Management
                  </h2>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid="button-export-inventory"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Report
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      data-testid="button-bulk-update-inventory"
                    >
                      <Clipboard className="h-4 w-4 mr-2" />
                      Bulk Update
                    </Button>
                  </div>
                </div>

                {/* Inventory Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Total Items</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {products.length}
                          </p>
                        </div>
                        <Package className="h-8 w-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Low Stock Alerts
                          </p>
                          <p className="text-2xl font-bold text-red-600">
                            {stats?.lowStockItems || 0}
                          </p>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-red-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Total Value</p>
                          <p className="text-2xl font-bold text-green-600">
                            $
                            {products
                              .reduce(
                                (sum, p) =>
                                  sum +
                                  parseFloat(p.price) * (p.stockQuantity || 0),
                                0,
                              )
                              .toLocaleString()}
                          </p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Inventory Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Inventory Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Brand</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Unit Price</TableHead>
                            <TableHead>Total Value</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {products.map((product) => {
                            const stock = product.stockQuantity || 0;
                            const isLowStock = stock < 10;
                            const totalValue =
                              parseFloat(product.price) * stock;

                            return (
                              <TableRow key={product.id}>
                                <TableCell>
                                  <div className="flex items-center space-x-3">
                                    <img
                                      src={
                                        product.imageUrl ||
                                        "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=40&h=40"
                                      }
                                      alt={product.name}
                                      className="w-10 h-10 rounded-lg object-cover"
                                    />
                                    <div>
                                      <p className="font-medium text-sm">
                                        {product.name}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {product.id.slice(-8)}
                                      </p>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>{product.brand || "N/A"}</TableCell>
                                <TableCell>{product.categoryId}</TableCell>
                                <TableCell>
                                  <div className="flex items-center space-x-2">
                                    <span
                                      className={`font-medium ${isLowStock ? "text-red-600" : "text-gray-900"}`}
                                    >
                                      {stock}
                                    </span>
                                    {isLowStock && (
                                      <AlertTriangle className="h-4 w-4 text-red-600" />
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  ${parseFloat(product.price).toFixed(2)}
                                </TableCell>
                                <TableCell className="font-medium">
                                  ${totalValue.toFixed(2)}
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      isLowStock
                                        ? "destructive"
                                        : stock > 50
                                          ? "default"
                                          : "secondary"
                                    }
                                  >
                                    {isLowStock
                                      ? "Low Stock"
                                      : stock > 50
                                        ? "In Stock"
                                        : "Limited"}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    data-testid={`button-reorder-${product.id}`}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Customers Tab */}
            <TabsContent value="customers" className="p-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2
                    className="text-xl font-semibold text-gray-900"
                    data-testid="customers-management-title"
                  >
                    Customer Management
                  </h2>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid="button-export-customers"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export List
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      data-testid="button-add-customer"
                    >
                      <UserCheck className="h-4 w-4 mr-2" />
                      Add Customer
                    </Button>
                  </div>
                </div>

                {/* Customer Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Total Customers
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {
                              Array.from(
                                new Set(orders.map((order) => order.userId)),
                              ).length
                            }
                          </p>
                        </div>
                        <Users className="h-8 w-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Active This Month
                          </p>
                          <p className="text-2xl font-bold text-green-600">
                            {
                              Array.from(
                                new Set(
                                  orders
                                    .filter((order) => {
                                      const orderDate = new Date(
                                        order.createdAt,
                                      );
                                      const now = new Date();
                                      return (
                                        orderDate.getMonth() ===
                                          now.getMonth() &&
                                        orderDate.getFullYear() ===
                                          now.getFullYear()
                                      );
                                    })
                                    .map((order) => order.userId),
                                ),
                              ).length
                            }
                          </p>
                        </div>
                        <UserCheck className="h-8 w-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Avg Order Value
                          </p>
                          <p className="text-2xl font-bold text-purple-600">
                            $
                            {orders.length > 0
                              ? (
                                  orders.reduce(
                                    (sum, order) =>
                                      sum + parseFloat(order.total),
                                    0,
                                  ) / orders.length
                                ).toFixed(0)
                              : "0"}
                          </p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Repeat Customers
                          </p>
                          <p className="text-2xl font-bold text-orange-600">
                            {(() => {
                              const customerOrderCounts = {};
                              orders.forEach((order) => {
                                customerOrderCounts[order.userId] =
                                  (customerOrderCounts[order.userId] || 0) + 1;
                              });
                              return Object.values(customerOrderCounts).filter(
                                (count) => count > 1,
                              ).length;
                            })()}
                          </p>
                        </div>
                        <Star className="h-8 w-8 text-orange-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Customer Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Customer Directory</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Customer</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Total Orders</TableHead>
                            <TableHead>Total Spent</TableHead>
                            <TableHead>Last Order</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(() => {
                            // Group orders by customer
                            const customerData = {};
                            orders.forEach((order) => {
                              if (!customerData[order.userId]) {
                                customerData[order.userId] = {
                                  userId: order.userId,
                                  email: order.user?.email || "Unknown",
                                  firstName: order.user?.firstName || "",
                                  lastName: order.user?.lastName || "",
                                  orders: [],
                                  totalSpent: 0,
                                };
                              }
                              customerData[order.userId].orders.push(order);
                              customerData[order.userId].totalSpent +=
                                parseFloat(order.total);
                            });

                            return Object.values(customerData).map(
                              (customer: any) => {
                                const lastOrder = customer.orders.sort(
                                  (a, b) =>
                                    new Date(b.createdAt).getTime() -
                                    new Date(a.createdAt).getTime(),
                                )[0];
                                const isActive = customer.orders.some(
                                  (order) => {
                                    const orderDate = new Date(order.createdAt);
                                    const thirtyDaysAgo = new Date();
                                    thirtyDaysAgo.setDate(
                                      thirtyDaysAgo.getDate() - 30,
                                    );
                                    return orderDate > thirtyDaysAgo;
                                  },
                                );

                                return (
                                  <TableRow key={customer.userId}>
                                    <TableCell>
                                      <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                                          {customer.firstName?.[0] ||
                                            customer.email[0].toUpperCase()}
                                        </div>
                                        <div>
                                          <p className="font-medium">
                                            {customer.firstName ||
                                            customer.lastName
                                              ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
                                              : "Anonymous User"}
                                          </p>
                                          <p className="text-sm text-gray-500">
                                            {customer.email}
                                          </p>
                                        </div>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="space-y-1">
                                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                                          <Mail className="h-3 w-3" />
                                          <span>{customer.email}</span>
                                        </div>
                                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                                          <Phone className="h-3 w-3" />
                                          <span>Not provided</span>
                                        </div>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <span className="font-medium">
                                        {customer.orders.length}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <span className="font-medium text-green-600">
                                        ${customer.totalSpent.toFixed(2)}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <div className="text-sm">
                                        <p>
                                          {new Date(
                                            lastOrder.createdAt,
                                          ).toLocaleDateString()}
                                        </p>
                                        <p className="text-gray-500">
                                          $
                                          {parseFloat(lastOrder.total).toFixed(
                                            2,
                                          )}
                                        </p>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <Badge
                                        variant={
                                          isActive ? "default" : "secondary"
                                        }
                                      >
                                        {isActive ? "Active" : "Inactive"}
                                      </Badge>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex space-x-1">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          data-testid={`button-message-${customer.userId}`}
                                        >
                                          <MessageSquare className="h-4 w-4" />
                                        </Button>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          data-testid={`button-view-customer-${customer.userId}`}
                                        >
                                          <Users className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                );
                              },
                            );
                          })()}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Quotes Tab */}
            <TabsContent value="users" className="p-6">
              <h2
                className="text-xl font-semibold text-gray-900 mb-6"
                data-testid="users-management-title"
              >
                User Management
              </h2>

              {usersLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <p className="text-gray-600" data-testid="users-count">
                      Total users: {users.length}
                    </p>
                  </div>

                  <Card>
                    <CardContent className="p-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.map((user: any) => (
                            <TableRow
                              key={user.id}
                              data-testid={`user-row-${user.id}`}
                            >
                              <TableCell className="font-medium">
                                {user.firstName} {user.lastName}
                              </TableCell>
                              <TableCell>{user.email}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    user.role === "admin"
                                      ? "destructive"
                                      : "secondary"
                                  }
                                >
                                  {user.role}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    user.emailVerified ? "default" : "outline"
                                  }
                                >
                                  {user.emailVerified
                                    ? "Verified"
                                    : "Unverified"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {new Date(user.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                {user.role === "user" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    data-testid={`promote-user-${user.id}`}
                                    disabled={promoteUserMutation.isPending}
                                    onClick={() => {
                                      promoteUserMutation.mutate(user.email);
                                    }}
                                  >
                                    <UserCheck className="h-4 w-4 mr-1" />
                                    Promote to Admin
                                  </Button>
                                )}
                                {user.role === "admin" && (
                                  <span className="text-sm text-gray-500">
                                    Admin User
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="p-6">
              <h2
                className="text-xl font-semibold text-gray-900 mb-6"
                data-testid="settings-management-title"
              >
                System Settings
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* General Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      General Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="site-name">Site Name</Label>
                      <Input
                        id="site-name"
                        placeholder="HVAC Pro Shop"
                        defaultValue="HVAC Pro Shop"
                        data-testid="input-site-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="site-description">Site Description</Label>
                      <Input
                        id="site-description"
                        placeholder="Professional HVAC Equipment & Parts"
                        defaultValue="Professional HVAC Equipment & Parts"
                        data-testid="input-site-description"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact-email">Contact Email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="admin@hvacproshop.com"
                        data-testid="input-contact-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone-number">Phone Number</Label>
                      <Input
                        id="phone-number"
                        placeholder="+1 (555) 123-4567"
                        data-testid="input-phone-number"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Security Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Security Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Two-Factor Authentication</Label>
                        <p className="text-sm text-gray-500">
                          Require 2FA for admin accounts
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="button-enable-2fa"
                      >
                        Enable
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Session Timeout</Label>
                        <p className="text-sm text-gray-500">
                          Auto-logout after inactivity
                        </p>
                      </div>
                      <Select defaultValue="30">
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15m</SelectItem>
                          <SelectItem value="30">30m</SelectItem>
                          <SelectItem value="60">1h</SelectItem>
                          <SelectItem value="120">2h</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Password Requirements</Label>
                        <p className="text-sm text-gray-500">
                          Minimum password strength
                        </p>
                      </div>
                      <Select defaultValue="strong">
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="basic">Basic</SelectItem>
                          <SelectItem value="strong">Strong</SelectItem>
                          <SelectItem value="very-strong">
                            Very Strong
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Database Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Database Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Backup Frequency</Label>
                        <p className="text-sm text-gray-500">
                          Automatic database backups
                        </p>
                      </div>
                      <Select defaultValue="daily">
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hourly">Hourly</SelectItem>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Data Retention</Label>
                        <p className="text-sm text-gray-500">
                          Keep backups for
                        </p>
                      </div>
                      <Select defaultValue="90">
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">30d</SelectItem>
                          <SelectItem value="90">90d</SelectItem>
                          <SelectItem value="180">180d</SelectItem>
                          <SelectItem value="365">1y</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      data-testid="button-backup-now"
                    >
                      <Database className="h-4 w-4 mr-2" />
                      Create Backup Now
                    </Button>
                  </CardContent>
                </Card>

                {/* API Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5" />
                      API Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>API Rate Limiting</Label>
                        <p className="text-sm text-gray-500">
                          Requests per minute
                        </p>
                      </div>
                      <Select defaultValue="1000">
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="100">100</SelectItem>
                          <SelectItem value="500">500</SelectItem>
                          <SelectItem value="1000">1000</SelectItem>
                          <SelectItem value="5000">5000</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>API Logging</Label>
                        <p className="text-sm text-gray-500">
                          Log all API requests
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="button-enable-api-logging"
                      >
                        Enabled
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="api-key">Master API Key</Label>
                      <div className="flex gap-2">
                        <Input
                          id="api-key"
                          type="password"
                          placeholder="••••••••••••••••"
                          readOnly
                          data-testid="input-api-key"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid="button-regenerate-api-key"
                        >
                          Regenerate
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Notification Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5" />
                      Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Low Stock Alerts</Label>
                        <p className="text-sm text-gray-500">
                          When inventory drops below
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          defaultValue="10"
                          className="w-16"
                          data-testid="input-low-stock-threshold"
                        />
                        <span className="text-sm text-gray-500">units</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Order Notifications</Label>
                        <p className="text-sm text-gray-500">
                          Email alerts for new orders
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="button-enable-order-notifications"
                      >
                        Enabled
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>System Maintenance</Label>
                        <p className="text-sm text-gray-500">
                          Alerts for system updates
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="button-enable-maintenance-notifications"
                      >
                        Enabled
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5" />
                      Payment Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currency">Default Currency</Label>
                      <Select defaultValue="USD">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD - US Dollar</SelectItem>
                          <SelectItem value="EUR">EUR - Euro</SelectItem>
                          <SelectItem value="GBP">
                            GBP - British Pound
                          </SelectItem>
                          <SelectItem value="CAD">
                            CAD - Canadian Dollar
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tax-rate">Tax Rate (%)</Label>
                      <Input
                        id="tax-rate"
                        type="number"
                        step="0.01"
                        defaultValue="8.25"
                        data-testid="input-tax-rate"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Stripe Integration</Label>
                        <p className="text-sm text-gray-500">
                          Payment processing
                        </p>
                      </div>
                      <Badge variant="default">Connected</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Save Settings */}
              <div className="flex justify-end mt-8 pt-6 border-t border-gray-200">
                <div className="flex gap-3">
                  <Button variant="outline" data-testid="button-reset-settings">
                    Reset to Defaults
                  </Button>
                  <Button data-testid="button-save-settings">
                    Save Settings
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Email Tab */}
            <TabsContent value="email" className="p-6">
              <div className="space-y-6">
                <h2
                  className="text-xl font-semibold text-gray-900"
                  data-testid="email-management-title"
                >
                  Email System Management
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Email Testing */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Mail className="h-5 w-5" />
                        Test Email System
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Test Email Address
                        </label>
                        <Input
                          type="email"
                          placeholder="test@example.com"
                          className="w-full"
                          data-testid="input-test-email"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Type
                        </label>
                        <Select>
                          <SelectTrigger data-testid="select-email-type">
                            <SelectValue placeholder="Select email type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="order-confirmation">
                              Order Confirmation
                            </SelectItem>
                            <SelectItem value="low-stock-alert">
                              Low Stock Alert
                            </SelectItem>
                            <SelectItem value="welcome">
                              Welcome Email
                            </SelectItem>
                            <SelectItem value="order-status">
                              Order Status Update
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        className="w-full"
                        data-testid="button-send-test-email"
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Send Test Email
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Email Statistics */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Email Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <p className="text-2xl font-bold text-green-600">
                            156
                          </p>
                          <p className="text-sm text-gray-600">
                            Emails Sent Today
                          </p>
                        </div>
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <p className="text-2xl font-bold text-blue-600">
                            98.2%
                          </p>
                          <p className="text-sm text-gray-600">Delivery Rate</p>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <p className="text-2xl font-bold text-purple-600">
                            45%
                          </p>
                          <p className="text-sm text-gray-600">Open Rate</p>
                        </div>
                        <div className="text-center p-4 bg-orange-50 rounded-lg">
                          <p className="text-2xl font-bold text-orange-600">
                            12
                          </p>
                          <p className="text-sm text-gray-600">
                            Failed Deliveries
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Email Templates */}
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Email Templates
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {[
                          {
                            name: "Order Confirmation",
                            status: "Active",
                            lastModified: "2 days ago",
                          },
                          {
                            name: "Low Stock Alert",
                            status: "Active",
                            lastModified: "1 week ago",
                          },
                          {
                            name: "Welcome Email",
                            status: "Active",
                            lastModified: "3 days ago",
                          },
                          {
                            name: "Order Status Update",
                            status: "Active",
                            lastModified: "5 days ago",
                          },
                          {
                            name: "Bulk Order Notification",
                            status: "Active",
                            lastModified: "1 week ago",
                          },
                        ].map((template, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-4 border rounded-lg"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Mail className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-medium">{template.name}</p>
                                <p className="text-sm text-gray-500">
                                  Last modified {template.lastModified}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="default">{template.status}</Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-edit-template-${index}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <OrderDetailsDialog
        order={selectedOrder}
        isOpen={isOrderDetailsOpen}
        onClose={() => {
          setIsOrderDetailsOpen(false);
          setSelectedOrder(null);
        }}
      />

      {/* Bulk Product Manager Dialog */}
      <BulkProductManager
        isOpen={isBulkManagerOpen}
        onClose={() => setIsBulkManagerOpen(false)}
      />

      <Footer />
    </div>
  );
}
