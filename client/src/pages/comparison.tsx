import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import ComparisonWizard from "@/components/comparison/comparison-wizard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, Star } from "lucide-react";
import type { Product } from "@/types";

export default function ComparisonPage() {
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);

  // Fetch popular products for suggestions
  const { data: popularProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/products", { limit: 6 }],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/products?limit=6');
      return response;
    },
  });

  const addToComparison = (product: Product) => {
    if (selectedProducts.length < 3 && !selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-100 rounded-full">
              <BarChart3 className="h-12 w-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            HVAC Product Comparison Tool
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Compare HVAC equipment specifications, features, and prices with AI-powered analysis 
            to make informed purchasing decisions.
          </p>
        </div>

        {/* Comparison Wizard */}
        <ComparisonWizard initialProducts={selectedProducts} />

        {/* Popular Products Section */}
        {popularProducts.length > 0 && selectedProducts.length < 3 && (
          <div className="mt-12">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-orange-600" />
                  <CardTitle>Popular Products to Compare</CardTitle>
                </div>
                <p className="text-gray-600 text-sm">
                  Quick-start your comparison with these popular HVAC products
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {popularProducts.slice(0, 6).map((product) => (
                    <div
                      key={product.id}
                      className="border rounded-lg p-4 hover:border-blue-300 transition-colors cursor-pointer"
                      onClick={() => addToComparison(product)}
                      data-testid={`popular-product-${product.id}`}
                    >
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-medium text-sm line-clamp-2">{product.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">{product.brand}</Badge>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs">4.5</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-lg font-bold text-green-600">${product.price}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={
                              selectedProducts.length >= 3 || 
                              selectedProducts.some(p => p.id === product.id)
                            }
                            data-testid={`button-add-to-comparison-${product.id}`}
                          >
                            {selectedProducts.some(p => p.id === product.id) 
                              ? "Added" 
                              : selectedProducts.length >= 3 
                                ? "Limit Reached" 
                                : "Add to Compare"
                            }
                          </Button>
                        </div>

                        <p className="text-xs text-gray-500 line-clamp-2">{product.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="p-3 bg-blue-100 rounded-full w-fit mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Side-by-Side Comparison</h3>
              <p className="text-sm text-gray-600">
                Compare up to 3 products with detailed specifications, features, and pricing information.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="p-3 bg-green-100 rounded-full w-fit mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">AI-Powered Analysis</h3>
              <p className="text-sm text-gray-600">
                Get professional insights and recommendations based on your specific needs and preferences.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="p-3 bg-purple-100 rounded-full w-fit mx-auto mb-4">
                <Star className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Expert Recommendations</h3>
              <p className="text-sm text-gray-600">
                Receive tailored suggestions for the best value, performance, or specific use cases.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}