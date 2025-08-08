import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { insertProductSchema, type Product, type Category } from "@shared/schema";
import { z } from "zod";

interface ProductFormProps {
  product?: Product | null;
  onSuccess?: () => void;
}

const productFormSchema = insertProductSchema.extend({
  price: z.string().min(1, "Price is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  stockQuantity: z.number().min(0, "Stock quantity cannot be negative"),
});

type ProductFormData = z.infer<typeof productFormSchema>;

export default function ProductForm({ product, onSuccess }: ProductFormProps) {
  const { toast } = useToast();
  
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name || "",
      description: product?.description || "",
      sku: product?.sku || "",
      price: product?.price || "",
      categoryId: product?.categoryId || "",
      stockQuantity: product?.stockQuantity || 0,
      imageUrl: product?.imageUrl || "",
      specifications: product?.specifications || null,
      isActive: product?.isActive ?? true,
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const payload = {
        ...data,
        price: data.price.toString(),
      };
      
      if (product) {
        await apiRequest("PUT", `/api/products/${product.id}`, payload);
      } else {
        await apiRequest("POST", "/api/products", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: product ? "Product updated" : "Product created",
        description: `Product has been ${product ? "updated" : "created"} successfully.`,
      });
      onSuccess?.();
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
        description: `Failed to ${product ? "update" : "create"} product. Please try again.`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProductFormData) => {
    createProductMutation.mutate(data);
  };

  if (categoriesLoading) {
    return (
      <div className="space-y-6" data-testid="product-form-loading">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="product-form">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Product Name */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel data-testid="label-product-name">Product Name *</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="Enter product name"
                    data-testid="input-product-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* SKU */}
          <FormField
            control={form.control}
            name="sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel data-testid="label-sku">SKU *</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="Enter product SKU"
                    data-testid="input-sku"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Price */}
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel data-testid="label-price">Price *</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="0.00"
                    type="number"
                    step="0.01"
                    min="0"
                    data-testid="input-price"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Category */}
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel data-testid="label-category">Category *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Stock Quantity */}
          <FormField
            control={form.control}
            name="stockQuantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel data-testid="label-stock">Stock Quantity *</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="0"
                    type="number"
                    min="0"
                    onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)}
                    data-testid="input-stock"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Image URL */}
          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel data-testid="label-image-url">Image URL</FormLabel>
                <FormControl>
                  <Input 
                    {...field}
                    value={field.value || ""}
                    placeholder="https://example.com/image.jpg"
                    type="url"
                    data-testid="input-image-url"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel data-testid="label-description">Description</FormLabel>
              <FormControl>
                <Textarea 
                  {...field}
                  value={field.value || ""}
                  placeholder="Enter product description"
                  rows={4}
                  data-testid="textarea-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Specifications */}
        <div className="space-y-2">
          <Label htmlFor="specifications" data-testid="label-specifications">
            Specifications (JSON)
          </Label>
          <Textarea
            id="specifications"
            placeholder='{"cooling_capacity": "5 Tons", "efficiency": "16 SEER"}'
            rows={3}
            value={form.watch("specifications") ? JSON.stringify(form.watch("specifications"), null, 2) : ""}
            onChange={(e) => {
              try {
                const parsed = e.target.value ? JSON.parse(e.target.value) : null;
                form.setValue("specifications", parsed);
              } catch {
                // Invalid JSON, don't update
              }
            }}
            data-testid="textarea-specifications"
          />
          <p className="text-sm text-gray-500">
            Enter specifications as JSON format (optional)
          </p>
        </div>

        {/* Active Status */}
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base" data-testid="label-active">
                  Active Product
                </FormLabel>
                <div className="text-sm text-gray-500">
                  Make this product visible to customers
                </div>
              </div>
              <FormControl>
                <Switch
                  checked={field.value ?? true}
                  onCheckedChange={field.onChange}
                  data-testid="switch-active"
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Preview Card */}
        {form.watch("imageUrl") && (
          <Card>
            <CardContent className="p-4">
              <Label className="text-sm font-medium mb-2 block" data-testid="label-preview">
                Preview
              </Label>
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={form.watch("imageUrl") ?? ""}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80";
                    }}
                    data-testid="img-preview"
                  />
                </div>
                <div>
                  <p className="font-medium text-gray-900" data-testid="text-preview-name">
                    {form.watch("name") || "Product Name"}
                  </p>
                  <p className="text-sm text-gray-500" data-testid="text-preview-price">
                    ${form.watch("price") || "0.00"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit Button */}
        <div className="flex space-x-4">
          <Button 
            type="submit" 
            disabled={createProductMutation.isPending}
            className="flex-1"
            data-testid="button-submit"
          >
            {createProductMutation.isPending ? "Saving..." : (product ? "Update Product" : "Create Product")}
          </Button>
          {onSuccess && (
            <Button 
              type="button" 
              variant="outline" 
              onClick={onSuccess}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
