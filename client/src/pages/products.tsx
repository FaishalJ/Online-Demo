import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import ProductCard from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ProductGridSkeleton } from "@/components/product/product-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product, Category } from "@/types";
import { Search, Filter, Package } from "lucide-react";

export default function Products() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const categoryParam = urlParams.get('category');
  
  const [filters, setFilters] = useState({
    search: '',
    categoryId: categoryParam || '',
    minPrice: '',
    maxPrice: '',
    inStock: false,
  });
  const [sortBy, setSortBy] = useState('featured');

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", filters.categoryId, filters.search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.search) params.append('search', filters.search);
      
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) throw new Error('Failed to fetch products');
      return response.json();
    },
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    // Filters are automatically applied via the query
  };

  const filteredProducts = products?.filter(product => {
    if (filters.inStock && (product.stockQuantity ?? 0) === 0) return false;
    if (filters.minPrice && parseFloat(product.price) < parseFloat(filters.minPrice)) return false;
    if (filters.maxPrice && parseFloat(product.price) > parseFloat(filters.maxPrice)) return false;
    return true;
  }) || [];

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price-high':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'newest':
        return (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <nav className="flex mb-8" aria-label="Breadcrumb" data-testid="breadcrumbs">
          <ol className="flex items-center space-x-2">
            <li><a href="/" className="text-gray-500 hover:text-primary" data-testid="link-home">Home</a></li>
            <li><span className="text-gray-400 mx-2">/</span></li>
            <li><span className="text-gray-900 font-medium" data-testid="text-current-page">Products</span></li>
          </ol>
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="h-5 w-5" />
                  <h3 className="font-semibold text-gray-900" data-testid="filters-title">Filters</h3>
                </div>
                
                {/* Search */}
                <div className="mb-6">
                  <Label htmlFor="search" className="text-sm font-medium text-gray-700 mb-2 block">
                    Search Products
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="search"
                      type="text"
                      placeholder="Search..."
                      value={filters.search}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                      className="pl-10"
                      data-testid="input-search"
                    />
                  </div>
                </div>

                {/* Category Filter */}
                <div className="mb-6">
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Category</Label>
                  <div className="space-y-2">
                    {categoriesLoading ? (
                      Array(3).fill(0).map((_, i) => (
                        <Skeleton key={i} className="h-6 w-full" />
                      ))
                    ) : (
                      categories?.map(category => (
                        <div key={category.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`category-${category.id}`}
                            checked={filters.categoryId === category.id}
                            onCheckedChange={(checked) => 
                              handleFilterChange('categoryId', checked ? category.id : '')
                            }
                            data-testid={`checkbox-category-${category.slug}`}
                          />
                          <Label
                            htmlFor={`category-${category.id}`}
                            className="text-sm text-gray-600 cursor-pointer"
                            data-testid={`label-category-${category.slug}`}
                          >
                            {category.name}
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div className="mb-6">
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Price Range</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="w-20"
                        data-testid="input-min-price"
                      />
                      <span className="text-gray-500">-</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="w-20"
                        data-testid="input-max-price"
                      />
                    </div>
                  </div>
                </div>

                {/* Stock Status Filter */}
                <div className="mb-6">
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Availability</Label>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="inStock"
                      checked={filters.inStock}
                      onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
                      data-testid="checkbox-in-stock"
                    />
                    <Label htmlFor="inStock" className="text-sm text-gray-600 cursor-pointer">
                      In Stock Only
                    </Label>
                  </div>
                </div>

                <Button 
                  onClick={applyFilters} 
                  className="w-full"
                  data-testid="button-apply-filters"
                >
                  Apply Filters
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900" data-testid="products-title">All Products</h1>
                <p className="text-gray-600 mt-1 text-sm sm:text-base" data-testid="products-count">
                  {productsLoading ? "Loading..." : `Showing ${sortedProducts.length} products`}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-36 sm:w-48" data-testid="select-sort">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Sort by: Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="newest">Newest First</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {productsLoading ? (
              <ProductGridSkeleton count={9} />
            ) : sortedProducts.length === 0 ? (
              <div className="text-center py-12" data-testid="no-products">
                <div className="max-w-md mx-auto">
                  <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No products found</h3>
                  <p className="text-gray-500 text-sm">Try adjusting your filters or search terms</p>
                  <Button 
                    onClick={() => window.location.href = "/products"}
                    className="mt-4"
                    variant="outline"
                    data-testid="button-clear-filters"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {sortedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
