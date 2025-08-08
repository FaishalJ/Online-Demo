import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, 
  Scale, 
  ShoppingCart, 
  Eye, 
  Download, 
  Share,
  Calculator,
  Bookmark
} from "lucide-react";
import type { Product } from "@/types";

interface ProductQuickActionsProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onAddToWishlist?: (product: Product) => void;
  onAddToComparison?: (product: Product) => void;
  onViewDetails?: (product: Product) => void;
}

export function ProductQuickActions({ 
  product, 
  onAddToCart, 
  onAddToWishlist, 
  onAddToComparison, 
  onViewDetails 
}: ProductQuickActionsProps) {
  const { toast } = useToast();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isInComparison, setIsInComparison] = useState(false);

  const handleAddToCart = () => {
    onAddToCart?.(product);
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const handleAddToWishlist = () => {
    onAddToWishlist?.(product);
    setIsInWishlist(!isInWishlist);
    toast({
      title: isInWishlist ? "Removed from Wishlist" : "Added to Wishlist",
      description: `${product.name} has been ${isInWishlist ? 'removed from' : 'added to'} your wishlist.`,
    });
  };

  const handleAddToComparison = () => {
    onAddToComparison?.(product);
    setIsInComparison(!isInComparison);
    toast({
      title: isInComparison ? "Removed from Comparison" : "Added to Comparison",
      description: `${product.name} has been ${isInComparison ? 'removed from' : 'added to'} comparison.`,
    });
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: product.name,
        text: `Check out this HVAC product: ${product.name}`,
        url: window.location.href,
      });
    } catch (error) {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied",
        description: "Product link has been copied to clipboard.",
      });
    }
  };

  const handleDownloadSpec = () => {
    // In a real implementation, this would download a spec sheet PDF
    toast({
      title: "Spec Sheet",
      description: "Downloading product specification sheet...",
    });
  };

  const isOutOfStock = (product.stockQuantity ?? 0) === 0;

  return (
    <div className="space-y-3" data-testid={`product-actions-${product.id}`}>
      {/* Primary Actions */}
      <div className="flex gap-2">
        <Button 
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1"
          data-testid={`button-add-cart-${product.id}`}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
        
        <Button 
          variant="outline" 
          onClick={onViewDetails}
          data-testid={`button-view-details-${product.id}`}
        >
          <Eye className="h-4 w-4" />
        </Button>
      </div>

      {/* Secondary Actions */}
      <div className="flex gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleAddToWishlist}
          className={`flex-1 ${isInWishlist ? 'text-red-600' : ''}`}
          data-testid={`button-wishlist-${product.id}`}
        >
          <Heart className={`mr-1 h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`} />
          Wishlist
        </Button>
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleAddToComparison}
          className={`flex-1 ${isInComparison ? 'text-blue-600' : ''}`}
          data-testid={`button-compare-${product.id}`}
        >
          <Scale className="mr-1 h-4 w-4" />
          Compare
        </Button>
      </div>

      {/* Utility Actions */}
      <div className="flex gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleDownloadSpec}
          data-testid={`button-download-spec-${product.id}`}
        >
          <Download className="mr-1 h-4 w-4" />
          Spec Sheet
        </Button>
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleShare}
          data-testid={`button-share-${product.id}`}
        >
          <Share className="mr-1 h-4 w-4" />
          Share
        </Button>
      </div>

      {/* Product Status Badges */}
      <div className="flex flex-wrap gap-1">
        {(product.stockQuantity ?? 0) > 0 && (
          <Badge variant="default" className="text-xs">
            {product.stockQuantity} in stock
          </Badge>
        )}
        
        {(product.stockQuantity ?? 0) === 0 && (
          <Badge variant="destructive" className="text-xs">
            Out of Stock
          </Badge>
        )}
        
        {(product.stockQuantity ?? 0) <= 5 && (product.stockQuantity ?? 0) > 0 && (
          <Badge variant="secondary" className="text-xs">
            Low Stock
          </Badge>
        )}
        
        {parseFloat(product.price) < 500 && (
          <Badge variant="outline" className="text-xs">
            <Calculator className="mr-1 h-3 w-3" />
            Budget Friendly
          </Badge>
        )}
      </div>
    </div>
  );
}