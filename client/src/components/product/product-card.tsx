import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { LoadingButton } from "@/components/ui/loading-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/types";
import { ShoppingCart } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cart", {
        productId: product.id,
        quantity: 1,
      });
    },
    onSuccess: () => {
      toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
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
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation when clicking the button
    
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your cart.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    
    if ((product.stockQuantity ?? 0) === 0) {
      toast({
        title: "Out of stock",
        description: "This item is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    addToCartMutation.mutate();
  };

  const stockQuantity = product.stockQuantity ?? 0;
  const stockStatus = stockQuantity > 0 ? "In Stock" : "Out of Stock";
  const stockColor = stockQuantity > 0 ? "text-success" : "text-destructive";
  const stockBadgeVariant = stockQuantity > 0 ? "default" : "destructive";

  return (
    <Card 
      className="group hover:shadow-lg transition-shadow duration-300 overflow-hidden" 
      data-testid={`product-card-${product.id}`}
    >
      <Link href={`/products/${product.id}`} className="block">
        <CardContent className="p-0">
          {/* Product Image */}
          <div className="aspect-square bg-gray-100 overflow-hidden relative">
            <img 
              src={product.imageUrl || "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400"} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              data-testid={`img-product-${product.id}`}
            />
            
            {/* Stock Badge */}
            <div className="absolute top-3 right-3">
              <Badge 
                variant={stockBadgeVariant}
                className={`${stockColor} ${stockQuantity > 0 ? 'bg-success/10 hover:bg-success/20 border-success' : ''}`}
                data-testid={`badge-stock-${product.id}`}
              >
                {stockStatus}
              </Badge>
            </div>
          </div>
          
          {/* Product Info */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500" data-testid={`text-category-${product.id}`}>
                {product.categoryId}
              </span>
              <span className={`text-sm font-semibold ${stockColor}`} data-testid={`text-stock-status-${product.id}`}>
                {stockQuantity > 0 ? `${stockQuantity} Available` : stockStatus}
              </span>
            </div>
            
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2" data-testid={`text-product-name-${product.id}`}>
              {product.name}
            </h3>
            
            <p className="text-gray-600 text-sm mb-4 line-clamp-2" data-testid={`text-product-description-${product.id}`}>
              {product.description || "Professional HVAC equipment for commercial and residential use."}
            </p>
            
            {/* Specifications Preview */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-gray-500" data-testid={`text-sku-${product.id}`}>
                  SKU: {product.sku}
                </p>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <span className="text-xl sm:text-2xl font-bold text-gray-900" data-testid={`text-price-${product.id}`}>
                ${parseFloat(product.price).toFixed(2)}
              </span>
              <LoadingButton 
                onClick={handleAddToCart}
                disabled={stockQuantity === 0}
                loading={addToCartMutation.isPending}
                loadingText="Adding..."
                size="sm"
                className="font-medium transition-colors w-full sm:w-auto bg-primary hover:bg-primary/90"
                data-testid={`button-add-to-cart-${product.id}`}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </LoadingButton>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
