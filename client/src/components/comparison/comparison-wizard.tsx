import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Search, X, Plus, BarChart3, Sparkles, Zap, Star, DollarSign, Award, Package } from "lucide-react";
import type { Product } from "@/types";

interface ComparisonWizardProps {
  initialProducts?: Product[];
  onClose?: () => void;
}

export default function ComparisonWizard({ initialProducts = [], onClose }: ComparisonWizardProps) {
  const { toast } = useToast();
  const [selectedProducts, setSelectedProducts] = useState<Product[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Search products for comparison
  const { data: searchResults = [], isLoading: searchLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      const response = await apiRequest('GET', `/api/products/search?q=${encodeURIComponent(searchQuery)}&limit=10`);
      return response.products || [];
    },
    enabled: searchQuery.length > 2,
  });

  // AI Comparison mutation
  const comparisonMutation = useMutation({
    mutationFn: async (productIds: string[]) => {
      const response = await apiRequest('POST', '/api/ai/compare', { productIds });
      return response.comparison;
    },
    onSuccess: (comparison) => {
      setAiComparison(comparison);
    },
    onError: (error) => {
      toast({
        title: "Comparison Failed",
        description: "Unable to generate AI comparison. Please try again.",
        variant: "destructive",
      });
    },
  });

  const [aiComparison, setAiComparison] = useState<string>("");

  const addProduct = (product: Product) => {
    if (selectedProducts.length >= 3) {
      toast({
        title: "Comparison Limit",
        description: "You can compare up to 3 products at a time.",
        variant: "destructive",
      });
      return;
    }

    if (selectedProducts.find(p => p.id === product.id)) {
      toast({
        title: "Product Already Added",
        description: "This product is already in your comparison.",
        variant: "destructive",
      });
      return;
    }

    setSelectedProducts([...selectedProducts, product]);
    setSearchQuery("");
    setShowSearch(false);
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId));
    setAiComparison(""); // Clear AI comparison when products change
  };

  const generateComparison = () => {
    if (selectedProducts.length < 2) {
      toast({
        title: "Insufficient Products",
        description: "Please select at least 2 products to compare.",
        variant: "destructive",
      });
      return;
    }

    const productIds = selectedProducts.map(p => p.id);
    comparisonMutation.mutate(productIds);
  };

  const renderProductCard = (product: Product) => (
    <Card key={product.id} className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg leading-tight">{product.name}</CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary">{product.brand}</Badge>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">4.5</span>
                <span className="text-xs text-gray-500">(24 reviews)</span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => removeProduct(product.id)}
            className="h-8 w-8 p-0 shrink-0"
            data-testid={`button-remove-product-${product.id}`}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="text-2xl font-bold text-green-600">${product.price}</span>
          </div>
          <Badge variant={product.stockQuantity > 0 ? "default" : "destructive"}>
            {product.stockQuantity > 0 ? "In Stock" : "Out of Stock"}
          </Badge>
        </div>

        {product.features && product.features.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Key Features</span>
            </div>
            <div className="space-y-1">
              {product.features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-blue-600 rounded-full" />
                  <span className="text-sm text-gray-700">{feature}</span>
                </div>
              ))}
              {product.features.length > 4 && (
                <div className="text-xs text-gray-500">
                  +{product.features.length - 4} more features
                </div>
              )}
            </div>
          </div>
        )}

        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">Specifications</span>
            </div>
            <div className="space-y-1">
              {Object.entries(product.specifications as Record<string, any>).slice(0, 3).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-medium">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => window.location.href = `/product/${product.id}`}
          data-testid={`button-view-details-${product.id}`}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6" data-testid="comparison-wizard">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-full">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Product Comparison Wizard</CardTitle>
                <p className="text-gray-600 text-sm">
                  Compare up to 3 HVAC products side-by-side with AI-powered analysis
                </p>
              </div>
            </div>
            {onClose && (
              <Button variant="ghost" onClick={onClose} data-testid="button-close-comparison">
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Product Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Selected Products */}
        {selectedProducts.map((product) => renderProductCard(product))}
        
        {/* Add Product Slots */}
        {Array.from({ length: 3 - selectedProducts.length }, (_, index) => (
          <Card key={`empty-${index}`} className="border-dashed border-2 border-gray-300">
            <CardContent className="flex items-center justify-center h-full min-h-[400px]">
              <div className="text-center space-y-4">
                <div className="p-4 bg-gray-100 rounded-full w-fit mx-auto">
                  <Plus className="h-8 w-8 text-gray-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Add Product</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Search and add products to compare specifications and features
                  </p>
                  <Button
                    onClick={() => setShowSearch(true)}
                    variant="outline"
                    className="w-full"
                    data-testid={`button-add-product-${index}`}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Search Products
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search Modal */}
      {showSearch && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Add Product to Comparison</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSearch(false)}
                data-testid="button-close-search"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for HVAC products..."
                className="pl-10"
                data-testid="input-product-search"
              />
            </div>

            {searchLoading && (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                <p className="text-sm text-gray-600 mt-2">Searching products...</p>
              </div>
            )}

            {searchResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    className="border rounded-lg p-4 bg-white cursor-pointer hover:border-blue-300 transition-colors"
                    onClick={() => addProduct(product)}
                    data-testid={`search-result-${product.id}`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm line-clamp-2">{product.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{product.brand}</Badge>
                          <span className="text-sm font-bold text-green-600">${product.price}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {searchQuery.length > 2 && searchResults.length === 0 && !searchLoading && (
              <div className="text-center py-8">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No products found for "{searchQuery}"</p>
                <p className="text-sm text-gray-500 mt-1">Try different keywords or browse categories</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Comparison Actions */}
      {selectedProducts.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-blue-600" />
                <div>
                  <h3 className="font-medium">Ready to Compare</h3>
                  <p className="text-sm text-gray-600">
                    {selectedProducts.length} product{selectedProducts.length !== 1 ? 's' : ''} selected
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setSelectedProducts([])}
                  disabled={selectedProducts.length === 0}
                  data-testid="button-clear-all"
                >
                  Clear All
                </Button>
                <Button
                  onClick={generateComparison}
                  disabled={selectedProducts.length < 2 || comparisonMutation.isPending}
                  data-testid="button-generate-comparison"
                >
                  {comparisonMutation.isPending ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate AI Comparison
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Comparison Results */}
      {aiComparison && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-100 rounded-full">
                <Sparkles className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-green-800">AI Comparison Analysis</CardTitle>
                <p className="text-sm text-green-700">Professional analysis powered by AI</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none text-green-900" data-testid="ai-comparison-results">
              <div className="whitespace-pre-wrap">{aiComparison}</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}