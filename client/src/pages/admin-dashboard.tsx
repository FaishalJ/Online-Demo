import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardMetrics } from "@/components/analytics/dashboard-metrics";
import { InventoryManagement } from "@/components/inventory/inventory-management";
import { ServiceManagement } from "@/components/service/service-management";
import { CustomerManagement } from "@/components/crm/customer-management";
import { QuoteGenerator } from "@/components/quotes/quote-generator";
import { EmailTesting } from "@/components/admin/email-testing";
import { 
  BarChart3, 
  Package, 
  Tag, 
  ClipboardList, 
  ShoppingCart, 
  Users,
  Wrench,
  FileText,
  Shield,
  Building2,
  Mail
} from "lucide-react";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("analytics");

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

    if (user && user.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the admin dashboard.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      return;
    }
  }, [isAuthenticated, authLoading, user, toast]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Shield className="mx-auto h-32 w-32 text-gray-400" />
            <p className="mt-4 text-gray-600">Checking permissions...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" data-testid="admin-dashboard">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="mt-2 text-gray-600">
                Comprehensive management center for your HVAC business
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Welcome back,</p>
              <p className="text-lg font-semibold text-gray-900">{user?.firstName || 'Administrator'}</p>
            </div>
          </div>
        </div>

        {/* Management Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="overflow-x-auto">
            <TabsList className="grid w-full grid-cols-8 min-w-max">
              <TabsTrigger value="analytics" className="flex items-center gap-2 whitespace-nowrap">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="inventory" className="flex items-center gap-2 whitespace-nowrap">
                <ClipboardList className="h-4 w-4" />
                Inventory
              </TabsTrigger>
              <TabsTrigger value="customers" className="flex items-center gap-2 whitespace-nowrap">
                <Users className="h-4 w-4" />
                Customers
              </TabsTrigger>
              <TabsTrigger value="service" className="flex items-center gap-2 whitespace-nowrap">
                <Wrench className="h-4 w-4" />
                Service
              </TabsTrigger>
              <TabsTrigger value="quotes" className="flex items-center gap-2 whitespace-nowrap">
                <FileText className="h-4 w-4" />
                Quotes
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center gap-2 whitespace-nowrap">
                <Package className="h-4 w-4" />
                Products
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center gap-2 whitespace-nowrap">
                <ShoppingCart className="h-4 w-4" />
                Orders
              </TabsTrigger>
              <TabsTrigger value="emails" className="flex items-center gap-2 whitespace-nowrap">
                <Mail className="h-4 w-4" />
                Email System
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Analytics Dashboard */}
          <TabsContent value="analytics" className="space-y-6">
            <DashboardMetrics />
          </TabsContent>

          {/* Inventory Management */}
          <TabsContent value="inventory" className="space-y-6">
            <InventoryManagement />
          </TabsContent>

          {/* Customer Management */}
          <TabsContent value="customers" className="space-y-6">
            <CustomerManagement />
          </TabsContent>

          {/* Service Management */}
          <TabsContent value="service" className="space-y-6">
            <ServiceManagement />
          </TabsContent>

          {/* Quote Management */}
          <TabsContent value="quotes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Quote Generator & Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <QuoteGenerator />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Products Management */}
          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Product Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Package className="mx-auto h-32 w-32 text-gray-400" />
                  <h3 className="mt-4 text-xl font-semibold text-gray-900">Product Management</h3>
                  <p className="mt-2 text-gray-600">
                    Advanced product management features coming soon. Use the existing admin panel for basic product operations.
                  </p>
                  <button
                    onClick={() => window.location.href = '/admin'}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Go to Product Admin
                  </button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Management */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Order Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <ShoppingCart className="mx-auto h-32 w-32 text-gray-400" />
                  <h3 className="mt-4 text-xl font-semibold text-gray-900">Order Management</h3>
                  <p className="mt-2 text-gray-600">
                    Advanced order management features coming soon. Use the existing admin panel for basic order operations.
                  </p>
                  <button
                    onClick={() => window.location.href = '/admin'}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Go to Order Admin
                  </button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email System Management */}
          <TabsContent value="emails" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Notification System
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EmailTesting />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}