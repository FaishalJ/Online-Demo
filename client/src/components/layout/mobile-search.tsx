import { useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import type { Product } from "@shared/schema";

interface MobileSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileSearch({ isOpen, onClose }: MobileSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: searchTerm.length > 2,
  });

  const filteredProducts = products?.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 5) || [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900" data-testid="mobile-search-title">
          Search Products
        </h2>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="p-2"
          data-testid="button-close-mobile-search"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Search Input */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="Search HVAC products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-3 text-base"
            autoFocus
            data-testid="input-mobile-search"
          />
        </div>
      </div>

      {/* Search Results */}
      <div className="px-4 pb-4 flex-1 overflow-y-auto">
        {searchTerm.length === 0 && (
          <div className="text-center py-8">
            <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500" data-testid="text-search-placeholder">
              Start typing to search for HVAC products
            </p>
          </div>
        )}

        {searchTerm.length > 0 && searchTerm.length <= 2 && (
          <div className="text-center py-8">
            <p className="text-gray-500" data-testid="text-search-min-chars">
              Type at least 3 characters to search
            </p>
          </div>
        )}

        {searchTerm.length > 2 && filteredProducts.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500" data-testid="text-no-search-results">
              No products found for "{searchTerm}"
            </p>
          </div>
        )}

        {filteredProducts.length > 0 && (
          <div className="space-y-3">
            {filteredProducts.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`} onClick={onClose}>
                <Card className="p-4 hover:shadow-md transition-shadow" data-testid={`search-result-${product.id}`}>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={product.imageUrl || "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48"}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        data-testid={`img-search-product-${product.id}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate" data-testid={`text-search-product-name-${product.id}`}>
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-500 truncate" data-testid={`text-search-product-sku-${product.id}`}>
                        SKU: {product.sku}
                      </p>
                      <p className="text-sm font-medium text-primary" data-testid={`text-search-product-price-${product.id}`}>
                        ${parseFloat(product.price).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
            
            {filteredProducts.length === 5 && (
              <Link href={`/products?search=${searchTerm}`} onClick={onClose}>
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  data-testid="button-view-all-results"
                >
                  View all results for "{searchTerm}"
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}