import { useState, useEffect } from "react";
import { Link } from "wouter";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { ProductComparison } from "@/components/product/product-comparison";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { Product } from "@/types";

export default function ComparisonPage() {
  const [comparisonProducts, setComparisonProducts] = useState<Product[]>([]);

  useEffect(() => {
    // Load comparison products from localStorage
    const stored = localStorage.getItem('comparison-products');
    if (stored) {
      try {
        setComparisonProducts(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to parse comparison products:', error);
      }
    }
  }, []);

  const removeProduct = (productId: string) => {
    const updated = comparisonProducts.filter(p => p.id !== productId);
    setComparisonProducts(updated);
    localStorage.setItem('comparison-products', JSON.stringify(updated));
  };

  const clearAll = () => {
    setComparisonProducts([]);
    localStorage.removeItem('comparison-products');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/products">
            <Button variant="ghost" size="sm" data-testid="button-back-products">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        </div>

        <ProductComparison 
          products={comparisonProducts}
          onRemoveProduct={removeProduct}
          onClearAll={clearAll}
        />
      </div>

      <Footer />
    </div>
  );
}