import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Package, Calculator, FileText, Users } from "lucide-react";
import type { Product } from "@/types";

interface BulkOrderProps {
  products: Product[];
  onOrderSubmit?: () => void;
}

interface BulkOrderItem {
  productId: string;
  quantity: number;
  notes?: string;
}

export function BulkOrder({ products, onOrderSubmit }: BulkOrderProps) {
  const { toast } = useToast();
  const [orderItems, setOrderItems] = useState<BulkOrderItem[]>(
    products.map(p => ({ productId: p.id, quantity: 1, notes: '' }))
  );
  const [projectDetails, setProjectDetails] = useState({
    projectName: '',
    customerName: '',
    deliveryDate: '',
    deliveryAddress: '',
    specialInstructions: '',
    priority: 'standard'
  });

  const bulkOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await fetch('/api/orders/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) throw new Error('Failed to submit bulk order');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Bulk Order Submitted",
        description: "Your bulk order has been submitted for review. You'll receive a quote within 24 hours.",
      });
      onOrderSubmit?.();
    },
    onError: (error: any) => {
      toast({
        title: "Order Failed",
        description: error.message || "Failed to submit bulk order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateQuantity = (productId: string, quantity: number) => {
    setOrderItems(prev =>
      prev.map(item =>
        item.productId === productId ? { ...item, quantity: Math.max(0, quantity) } : item
      )
    );
  };

  const updateNotes = (productId: string, notes: string) => {
    setOrderItems(prev =>
      prev.map(item =>
        item.productId === productId ? { ...item, notes } : item
      )
    );
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      return total + (product ? parseFloat(product.price) * item.quantity : 0);
    }, 0);
  };

  const handleSubmit = () => {
    const validItems = orderItems.filter(item => item.quantity > 0);
    
    if (validItems.length === 0) {
      toast({
        title: "No Items Selected",
        description: "Please specify quantities for at least one product.",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      items: validItems,
      projectDetails,
      total: calculateTotal(),
      estimatedDelivery: projectDetails.deliveryDate,
    };

    bulkOrderMutation.mutate(orderData);
  };

  return (
    <div className="space-y-6" data-testid="bulk-order">
      {/* Project Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Project Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="project-name">Project Name *</Label>
              <Input
                id="project-name"
                value={projectDetails.projectName}
                onChange={(e) => setProjectDetails(prev => ({ ...prev, projectName: e.target.value }))}
                placeholder="e.g., Office Building HVAC Upgrade"
                data-testid="input-project-name"
              />
            </div>
            <div>
              <Label htmlFor="customer-name">Customer/Company Name *</Label>
              <Input
                id="customer-name"
                value={projectDetails.customerName}
                onChange={(e) => setProjectDetails(prev => ({ ...prev, customerName: e.target.value }))}
                placeholder="Company or customer name"
                data-testid="input-customer-name"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="delivery-date">Requested Delivery Date</Label>
              <Input
                id="delivery-date"
                type="date"
                value={projectDetails.deliveryDate}
                onChange={(e) => setProjectDetails(prev => ({ ...prev, deliveryDate: e.target.value }))}
                data-testid="input-delivery-date"
              />
            </div>
            <div>
              <Label htmlFor="priority">Order Priority</Label>
              <Select 
                value={projectDetails.priority} 
                onValueChange={(value) => setProjectDetails(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger data-testid="select-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard (5-7 business days)</SelectItem>
                  <SelectItem value="expedited">Expedited (2-3 business days)</SelectItem>
                  <SelectItem value="rush">Rush (Next business day)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="delivery-address">Delivery Address</Label>
            <Textarea
              id="delivery-address"
              value={projectDetails.deliveryAddress}
              onChange={(e) => setProjectDetails(prev => ({ ...prev, deliveryAddress: e.target.value }))}
              placeholder="Complete delivery address including any special delivery instructions"
              data-testid="textarea-delivery-address"
            />
          </div>

          <div>
            <Label htmlFor="special-instructions">Special Instructions</Label>
            <Textarea
              id="special-instructions"
              value={projectDetails.specialInstructions}
              onChange={(e) => setProjectDetails(prev => ({ ...prev, specialInstructions: e.target.value }))}
              placeholder="Any special requirements, installation notes, or project details"
              data-testid="textarea-special-instructions"
            />
          </div>
        </CardContent>
      </Card>

      {/* Product Quantities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Product Quantities
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {products.map((product, index) => {
            const orderItem = orderItems.find(item => item.productId === product.id);
            return (
              <div key={product.id} data-testid={`bulk-item-${product.id}`}>
                {index > 0 && <Separator className="my-4" />}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Product Info */}
                  <div className="lg:col-span-6">
                    <div className="flex gap-4">
                      <img
                        src={product.imageUrl || `https://images.unsplash.com/photo-1621905251189-08b45d6a269e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100`}
                        alt={product.name}
                        className="w-16 h-16 object-cover rounded"
                        data-testid={`bulk-product-image-${product.id}`}
                      />
                      <div className="flex-1">
                        <h4 className="font-medium" data-testid={`bulk-product-name-${product.id}`}>
                          {product.name}
                        </h4>
                        <p className="text-sm text-gray-600" data-testid={`bulk-product-brand-${product.id}`}>
                          {(product as any).brand || 'Brand N/A'} • {product.sku}
                        </p>
                        <p className="text-lg font-semibold text-green-600" data-testid={`bulk-product-price-${product.id}`}>
                          ${parseFloat(product.price).toFixed(2)} each
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quantity Input */}
                  <div className="lg:col-span-2">
                    <Label htmlFor={`quantity-${product.id}`} className="text-sm">Quantity</Label>
                    <Input
                      id={`quantity-${product.id}`}
                      type="number"
                      min="0"
                      value={orderItem?.quantity || 0}
                      onChange={(e) => updateQuantity(product.id, parseInt(e.target.value) || 0)}
                      data-testid={`input-quantity-${product.id}`}
                    />
                    {(product.stockQuantity ?? 0) < (orderItem?.quantity || 0) && (
                      <p className="text-xs text-amber-600 mt-1">
                        Only {product.stockQuantity} available
                      </p>
                    )}
                  </div>

                  {/* Subtotal */}
                  <div className="lg:col-span-2">
                    <Label className="text-sm">Subtotal</Label>
                    <p className="text-lg font-semibold" data-testid={`subtotal-${product.id}`}>
                      ${((orderItem?.quantity || 0) * parseFloat(product.price)).toFixed(2)}
                    </p>
                  </div>

                  {/* Notes */}
                  <div className="lg:col-span-2">
                    <Label htmlFor={`notes-${product.id}`} className="text-sm">Notes</Label>
                    <Input
                      id={`notes-${product.id}`}
                      placeholder="Special notes"
                      value={orderItem?.notes || ''}
                      onChange={(e) => updateNotes(product.id, e.target.value)}
                      data-testid={`input-notes-${product.id}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card className="bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Order Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Total Items:</span>
              <span data-testid="total-items">{orderItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span data-testid="order-subtotal">${calculateTotal().toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-semibold">
              <span>Estimated Total:</span>
              <span data-testid="order-total">${calculateTotal().toFixed(2)}</span>
            </div>
            <p className="text-xs text-gray-600">
              * Final pricing may vary based on current market rates and volume discounts. 
              Tax and shipping will be calculated separately.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <Button variant="outline" data-testid="button-save-quote">
              <FileText className="mr-2 h-4 w-4" />
              Save as Quote
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={bulkOrderMutation.isPending}
              className="bg-primary hover:bg-primary/90"
              data-testid="button-submit-bulk-order"
            >
              <Users className="mr-2 h-4 w-4" />
              {bulkOrderMutation.isPending ? "Submitting..." : "Submit for Review"}
            </Button>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Your bulk order will be reviewed by our team. You'll receive a detailed quote with 
            final pricing, delivery schedule, and payment terms within 24 hours.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}