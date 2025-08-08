import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Heart, Share2, Mail, ShoppingCart, Trash2, Plus, List } from "lucide-react";
import type { Product } from "@/types";

interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
  notes?: string;
  priority: 'low' | 'medium' | 'high';
  addedAt: string;
}

interface WishlistProps {
  onAddToCart?: (productId: string) => void;
}

export function Wishlist({ onAddToCart }: WishlistProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [shareEmail, setShareEmail] = useState("");
  const [shareNotes, setShareNotes] = useState("");

  const { data: wishlistItems = [], isLoading } = useQuery<WishlistItem[]>({
    queryKey: ["/api/wishlist"],
    retry: false,
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const response = await fetch(`/api/wishlist/${itemId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to remove from wishlist');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Removed from Wishlist",
        description: "Item has been removed from your wishlist.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove item from wishlist.",
        variant: "destructive",
      });
    },
  });

  const updateWishlistItemMutation = useMutation({
    mutationFn: async ({ itemId, data }: { itemId: string; data: any }) => {
      const response = await fetch(`/api/wishlist/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update wishlist item');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
    },
  });

  const shareWishlistMutation = useMutation({
    mutationFn: async (shareData: any) => {
      const response = await fetch('/api/wishlist/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shareData),
      });
      if (!response.ok) throw new Error('Failed to share wishlist');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Wishlist Shared",
        description: "Your wishlist has been shared successfully.",
      });
      setShareEmail("");
      setShareNotes("");
    },
    onError: (error: any) => {
      toast({
        title: "Share Failed",
        description: error.message || "Failed to share wishlist.",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = (productId: string) => {
    onAddToCart?.(productId);
    toast({
      title: "Added to Cart",
      description: "Product has been added to your cart.",
    });
  };

  const handleShare = () => {
    if (!shareEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter an email address to share your wishlist.",
        variant: "destructive",
      });
      return;
    }

    shareWishlistMutation.mutate({
      email: shareEmail,
      notes: shareNotes,
      items: wishlistItems.map(item => ({
        productName: item.product.name,
        productPrice: item.product.price,
        notes: item.notes,
        priority: item.priority,
      })),
    });
  };

  const updateItemPriority = (itemId: string, priority: 'low' | 'medium' | 'high') => {
    updateWishlistItemMutation.mutate({
      itemId,
      data: { priority },
    });
  };

  const updateItemNotes = (itemId: string, notes: string) => {
    updateWishlistItemMutation.mutate({
      itemId,
      data: { notes },
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const calculateTotal = () => {
    return wishlistItems.reduce((total, item) => total + parseFloat(item.product.price), 0);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="wishlist">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Wishlist</h1>
          <p className="text-gray-600">{wishlistItems.length} items saved</p>
        </div>
        
        {wishlistItems.length > 0 && (
          <div className="flex gap-2">
            <Button variant="outline" data-testid="button-export-wishlist">
              <List className="mr-2 h-4 w-4" />
              Export List
            </Button>
            <Button variant="outline" data-testid="button-share-wishlist">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>
        )}
      </div>

      {wishlistItems.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Your Wishlist is Empty</h3>
            <p className="text-gray-500 mb-6">
              Save products you're interested in to easily find them later and share with your team.
            </p>
            <Button data-testid="button-browse-products">
              Browse Products
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Wishlist Items */}
          <div className="lg:col-span-2 space-y-4">
            {wishlistItems.map((item) => (
              <Card key={item.id} data-testid={`wishlist-item-${item.id}`}>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <img
                      src={item.product.imageUrl || `https://images.unsplash.com/photo-1621905251189-08b45d6a269e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150`}
                      alt={item.product.name}
                      className="w-24 h-24 object-cover rounded-lg"
                      data-testid={`wishlist-product-image-${item.id}`}
                    />
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-lg font-semibold" data-testid={`wishlist-product-name-${item.id}`}>
                            {item.product.name}
                          </h3>
                          <p className="text-gray-600" data-testid={`wishlist-product-brand-${item.id}`}>
                            {(item.product as any).brand || 'Brand N/A'} • {item.product.sku}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromWishlistMutation.mutate(item.id)}
                          data-testid={`button-remove-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Badge 
                          variant={getPriorityColor(item.priority)}
                          data-testid={`priority-${item.id}`}
                        >
                          {item.priority} priority
                        </Badge>
                        <span className="text-2xl font-bold text-green-600" data-testid={`price-${item.id}`}>
                          ${parseFloat(item.product.price).toFixed(2)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <Label className="text-sm">Priority Level</Label>
                          <Select
                            value={item.priority}
                            onValueChange={(value: 'low' | 'medium' | 'high') => updateItemPriority(item.id, value)}
                          >
                            <SelectTrigger className="w-full" data-testid={`select-priority-${item.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low Priority</SelectItem>
                              <SelectItem value="medium">Medium Priority</SelectItem>
                              <SelectItem value="high">High Priority</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label className="text-sm">Personal Notes</Label>
                          <Input
                            placeholder="Add notes..."
                            value={item.notes || ''}
                            onChange={(e) => updateItemNotes(item.id, e.target.value)}
                            data-testid={`input-notes-${item.id}`}
                          />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleAddToCart(item.product.id)}
                          disabled={(item.product.stockQuantity ?? 0) === 0}
                          data-testid={`button-add-cart-${item.id}`}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Add to Cart
                        </Button>
                        <Button variant="outline" data-testid={`button-view-details-${item.id}`}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Wishlist Summary & Actions */}
          <div className="space-y-6">
            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Wishlist Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Total Items:</span>
                  <span data-testid="total-items">{wishlistItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Value:</span>
                  <span className="font-semibold" data-testid="total-value">
                    ${calculateTotal().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>High Priority:</span>
                  <span data-testid="high-priority-count">
                    {wishlistItems.filter(item => item.priority === 'high').length}
                  </span>
                </div>
                <Button 
                  className="w-full" 
                  disabled={wishlistItems.length === 0}
                  data-testid="button-add-all-cart"
                >
                  Add All to Cart
                </Button>
              </CardContent>
            </Card>

            {/* Share Wishlist */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Share Wishlist
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="share-email">Email Address</Label>
                  <Input
                    id="share-email"
                    type="email"
                    placeholder="colleague@company.com"
                    value={shareEmail}
                    onChange={(e) => setShareEmail(e.target.value)}
                    data-testid="input-share-email"
                  />
                </div>
                <div>
                  <Label htmlFor="share-notes">Message (Optional)</Label>
                  <Textarea
                    id="share-notes"
                    placeholder="Add a message for the recipient..."
                    value={shareNotes}
                    onChange={(e) => setShareNotes(e.target.value)}
                    data-testid="textarea-share-notes"
                  />
                </div>
                <Button 
                  onClick={handleShare}
                  disabled={shareWishlistMutation.isPending}
                  className="w-full"
                  data-testid="button-send-wishlist"
                >
                  {shareWishlistMutation.isPending ? "Sending..." : "Send Wishlist"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}