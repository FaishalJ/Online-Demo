import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Category, Product } from "@/types";
import { ArrowRight, Package } from "lucide-react";

export default function Categories() {
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  // Count products per category
  const getCategoryProductCount = (categoryId: string) => {
    return products.filter(product => product.categoryId === categoryId).length;
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="categories-page">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4" data-testid="categories-title">
            Product Categories
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="categories-description">
            Browse our comprehensive selection of HVAC equipment and parts by category. 
            From air conditioners to thermostats, we have everything you need for your projects.
          </p>
        </div>

        {/* Categories Grid */}
        {categoriesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <Card key={i} className="h-48">
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : categories && categories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map(category => {
              const productCount = getCategoryProductCount(category.id);
              return (
                <Card 
                  key={category.id} 
                  className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
                  data-testid={`card-category-${category.slug}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {productCount} {productCount === 1 ? 'Product' : 'Products'}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-semibold text-gray-900" data-testid={`title-${category.slug}`}>
                      {category.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-gray-600 mb-4 line-clamp-2" data-testid={`description-${category.slug}`}>
                      {category.description || 'High-quality HVAC equipment and components for professional contractors.'}
                    </p>
                    
                    <Link href={`/products?category=${category.id}`}>
                      <Button 
                        className="w-full group-hover:bg-primary group-hover:text-white transition-colors"
                        variant="outline"
                        data-testid={`button-browse-${category.slug}`}
                      >
                        Browse Products
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Categories Found</h3>
            <p className="text-gray-600">Categories will appear here once they are added to the system.</p>
          </div>
        )}

        {/* Stats Section */}
        {categories && categories.length > 0 && (
          <div className="mt-16 bg-white rounded-lg shadow-sm p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Our Product Range</h2>
              <p className="text-gray-600">Comprehensive HVAC solutions for every project</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-4">
                <div className="text-3xl font-bold text-primary mb-1">{categories.length}</div>
                <div className="text-sm text-gray-600">Categories</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-bold text-primary mb-1">{products.length}</div>
                <div className="text-sm text-gray-600">Products</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-bold text-primary mb-1">500+</div>
                <div className="text-sm text-gray-600">Brands</div>
              </div>
              <div className="p-4">
                <div className="text-3xl font-bold text-primary mb-1">24/7</div>
                <div className="text-sm text-gray-600">Support</div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-12 bg-gradient-to-r from-primary to-blue-700 rounded-lg p-8 text-white">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Need Help Finding What You're Looking For?</h2>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              Our team of HVAC experts is here to help you find the right equipment and parts for your specific needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products">
                <Button 
                  size="lg" 
                  className="bg-white text-primary hover:bg-gray-100"
                  data-testid="button-view-all-products"
                >
                  View All Products
                </Button>
              </Link>
              <Link href="/bulk-order">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-primary"
                  data-testid="button-bulk-order"
                >
                  Request Bulk Quote
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}