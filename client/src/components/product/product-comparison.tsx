import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { X, Scale, Star } from "lucide-react";
import type { Product } from "@/types";

interface ProductComparisonProps {
  products: Product[];
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
}

export function ProductComparison({ products, onRemoveProduct, onClearAll }: ProductComparisonProps) {
  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Scale className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Products to Compare</h3>
          <p className="text-gray-500 text-sm">Add products to comparison from the product listings</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="product-comparison">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Product Comparison</h2>
        <Button 
          variant="outline" 
          onClick={onClearAll}
          data-testid="button-clear-comparison"
        >
          Clear All
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="relative" data-testid={`comparison-product-${product.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 z-10"
              onClick={() => onRemoveProduct(product.id)}
              data-testid={`button-remove-${product.id}`}
            >
              <X className="h-4 w-4" />
            </Button>

            <CardHeader>
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
                <img
                  src={product.imageUrl || `https://images.unsplash.com/photo-1621905251189-08b45d6a269e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400`}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  data-testid={`img-product-${product.id}`}
                />
              </div>
              <CardTitle className="text-lg" data-testid={`title-${product.id}`}>
                {product.name}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" data-testid={`brand-${product.id}`}>
                  {(product as any).brand || 'Brand N/A'}
                </Badge>
                <Badge variant="outline" data-testid={`sku-${product.id}`}>
                  {product.sku}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Price */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Price</span>
                <span className="text-xl font-bold text-green-600" data-testid={`price-${product.id}`}>
                  ${parseFloat(product.price).toFixed(2)}
                </span>
              </div>

              <Separator />

              {/* Specifications */}
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Specifications</h4>
                
                <div className="space-y-2 text-sm">
                  {product.specifications && typeof product.specifications === 'object' && 
                   Object.entries(product.specifications).slice(0, 4).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="font-medium" data-testid={`spec-${key}-${product.id}`}>
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Stock Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Stock</span>
                <Badge 
                  variant={(product.stockQuantity ?? 0) > 0 ? "default" : "destructive"}
                  data-testid={`stock-${product.id}`}
                >
                  {(product.stockQuantity ?? 0) > 0 ? `${product.stockQuantity} in stock` : "Out of stock"}
                </Badge>
              </div>

              {/* Features */}
              {(product as any).features && Array.isArray((product as any).features) && (product as any).features.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Key Features</h4>
                    <ul className="text-xs space-y-1">
                      {((product as any).features as string[]).slice(0, 3).map((feature: string, index: number) => (
                        <li key={index} className="flex items-start gap-1" data-testid={`feature-${index}-${product.id}`}>
                          <Star className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {/* Action Buttons */}
              <div className="pt-4 space-y-2">
                <Button 
                  className="w-full"
                  disabled={(product.stockQuantity ?? 0) === 0}
                  data-testid={`button-add-cart-${product.id}`}
                >
                  Add to Cart
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  data-testid={`button-view-details-${product.id}`}
                >
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Comparison Summary */}
      {products.length > 1 && (
        <Card className="bg-blue-50">
          <CardHeader>
            <CardTitle className="text-lg">Comparison Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">Price Range</h4>
                <p data-testid="price-range-summary">
                  ${Math.min(...products.map(p => parseFloat(p.price))).toFixed(2)} - 
                  ${Math.max(...products.map(p => parseFloat(p.price))).toFixed(2)}
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Brands</h4>
                <p data-testid="brands-summary">
                  {Array.from(new Set(products.map(p => (p as any).brand || 'N/A'))).join(', ')}
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Average Price</h4>
                <p data-testid="avg-price-summary">
                  ${(products.reduce((sum, p) => sum + parseFloat(p.price), 0) / products.length).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}