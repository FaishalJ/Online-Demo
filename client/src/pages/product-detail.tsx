import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import type { Product } from "@/types";
import { ShoppingCart, Heart, FileText, Truck, Shield, Wrench, Plus, Minus, Star } from "lucide-react";

export default function ProductDetail() {
  const params = useParams();
  const productId = params.id;
  const [quantity, setQuantity] = useState(1);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: ["/api/products", productId],
    enabled: !!productId,
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      if (!productId) throw new Error("Product ID is required");
      await apiRequest("POST", "/api/cart", {
        productId,
        quantity,
      });
    },
    onSuccess: () => {
      toast({
        title: "Added to cart",
        description: `${product?.name} has been added to your cart.`,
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

  const incrementQuantity = () => {
    if (product && quantity < (product.stockQuantity ?? 0)) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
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
    addToCartMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <Skeleton className="aspect-square rounded-xl mb-4" />
              <div className="grid grid-cols-4 gap-4">
                {Array(4).fill(0).map((_, i) => (
                  <Skeleton key={i} className="aspect-square rounded-lg" />
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="product-not-found">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
            <p className="text-gray-600">The product you're looking for doesn't exist or has been removed.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const stockQuantity = product.stockQuantity ?? 0;
  const stockStatus = stockQuantity > 0 ? "In Stock" : "Out of Stock";
  const stockColor = stockQuantity > 0 ? "text-success" : "text-destructive";

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <nav className="flex mb-8" aria-label="Breadcrumb" data-testid="breadcrumbs">
          <ol className="flex items-center space-x-2">
            <li><a href="/" className="text-gray-500 hover:text-primary" data-testid="link-home">Home</a></li>
            <li><span className="text-gray-400 mx-2">/</span></li>
            <li><a href="/products" className="text-gray-500 hover:text-primary" data-testid="link-products">Products</a></li>
            <li><span className="text-gray-400 mx-2">/</span></li>
            <li><span className="text-gray-900 font-medium" data-testid="text-product-name">{product.name}</span></li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div>
            <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4" data-testid="product-main-image">
              <img 
                src={product.imageUrl || "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600"} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-4 gap-4">
              {/* Thumbnail images */}
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-gray-300" data-testid={`thumbnail-${i}`}>
                  <img 
                    src={product.imageUrl || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150"} 
                    alt={`${product.name} view ${i + 1}`} 
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Product Information */}
          <div>
            <div className="mb-4">
              <Badge variant="secondary" className="mb-2" data-testid="badge-category">
                {product.categoryId}
              </Badge>
              <h1 className="text-3xl font-bold text-gray-900 mt-2" data-testid="text-product-title">
                {product.name}
              </h1>
              <div className="flex items-center mt-2">
                <div className="flex text-yellow-400">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <span className="ml-2 text-sm text-gray-600" data-testid="text-reviews">(24 reviews)</span>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl font-bold text-gray-900" data-testid="text-price">
                  ${parseFloat(product.price).toFixed(2)}
                </span>
                <Badge 
                  variant={stockQuantity > 0 ? "default" : "destructive"}
                  className={`${stockColor} bg-success/10 hover:bg-success/20`}
                  data-testid="badge-stock-status"
                >
                  {stockStatus} - {stockQuantity} Available
                </Badge>
              </div>
              <p className="text-gray-600" data-testid="text-description">
                {product.description}
              </p>
            </div>

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="specifications-title">
                  Specifications
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">SKU</span>
                    <span className="font-medium" data-testid="text-sku">{product.sku}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Stock Quantity</span>
                    <span className="font-medium" data-testid="text-stock-quantity">{stockQuantity} units</span>
                  </div>
                </div>
              </div>
            )}

            {/* Quantity and Add to Cart */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                  className="px-3 py-2"
                  data-testid="button-decrease-quantity"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-4 py-2 text-center min-w-[60px]" data-testid="text-quantity">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={incrementQuantity}
                  disabled={quantity >= stockQuantity}
                  className="px-3 py-2"
                  data-testid="button-increase-quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button 
                onClick={handleAddToCart}
                disabled={stockQuantity === 0 || addToCartMutation.isPending}
                className="flex-1"
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
              </Button>
            </div>

            {/* Additional Actions */}
            <div className="flex space-x-4 mb-6">
              <Button variant="outline" className="flex-1" data-testid="button-add-to-wishlist">
                <Heart className="mr-2 h-4 w-4" />
                Add to Wishlist
              </Button>
              <Button variant="outline" className="flex-1" data-testid="button-request-quote">
                <FileText className="mr-2 h-4 w-4" />
                Request Quote
              </Button>
            </div>

            {/* Trust Badges */}
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-3 gap-4 text-center text-sm text-gray-600">
                  <div data-testid="trust-badge-shipping">
                    <Truck className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-medium">Free Shipping</p>
                    <p>On orders over $500</p>
                  </div>
                  <div data-testid="trust-badge-warranty">
                    <Shield className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-medium">Warranty</p>
                    <p>Manufacturer backed</p>
                  </div>
                  <div data-testid="trust-badge-support">
                    <Wrench className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-medium">Expert Support</p>
                    <p>Technical assistance</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
