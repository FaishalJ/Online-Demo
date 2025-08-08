import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { BulkOrder } from "@/components/product/bulk-order";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Users } from "lucide-react";
import type { Product } from "@/types";

export default function BulkOrderPage() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to access bulk ordering.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 2000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  useEffect(() => {
    // Load products from localStorage or URL params
    const stored = localStorage.getItem('bulk-order-products');
    if (stored) {
      try {
        setSelectedProducts(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to parse bulk order products:', error);
      }
    }
  }, []);

  const handleOrderSubmit = () => {
    // Clear selected products and navigate to orders
    localStorage.removeItem('bulk-order-products');
    setSelectedProducts([]);
    navigate('/orders');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 bg-gray-300 rounded-full animate-pulse mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/products">
              <Button variant="ghost" size="sm" data-testid="button-back-products">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Products
              </Button>
            </Link>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Users className="h-5 w-5" />
            <span className="text-sm">Professional Bulk Ordering</span>
          </div>
        </div>

        {selectedProducts.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Products Selected</h2>
            <p className="text-gray-600 mb-8">
              Add products to your bulk order from the products page to get started.
            </p>
            <Link href="/products">
              <Button>Browse Products</Button>
            </Link>
          </div>
        ) : (
          <BulkOrder 
            products={selectedProducts}
            onOrderSubmit={handleOrderSubmit}
          />
        )}
      </div>

      <Footer />
    </div>
  );
}