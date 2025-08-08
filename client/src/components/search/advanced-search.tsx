import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Filter, X, Sparkles, TrendingUp, Zap, Star } from "lucide-react";
import type { Product, Category } from "@/types";

interface AdvancedSearchProps {
  onSearch: (results: Product[]) => void;
  onFiltersChange?: (filters: SearchFilters) => void;
  initialQuery?: string;
}

interface SearchFilters {
  query: string;
  categoryId: string;
  brandFilter: string[];
  priceRange: [number, number];
  rating: number;
  inStock: boolean;
  features: string[];
  sortBy: string;
}

interface AISearchSuggestion {
  query: string;
  category?: string;
  confidence: number;
}

const HVAC_FEATURES = [
  'Energy Star Certified',
  'Smart Controls',
  'Variable Speed',
  'High SEER Rating',
  'Multi-Zone',
  'Heat Pump',
  'Programmable',
  'Wi-Fi Enabled',
  'Quiet Operation',
  'Compact Design',
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
];

export default function AdvancedSearch({ onSearch, onFiltersChange, initialQuery = '' }: AdvancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: initialQuery,
    categoryId: '',
    brandFilter: [],
    priceRange: [0, 10000],
    rating: 0,
    inStock: false,
    features: [],
    sortBy: 'relevance',
  });

  const [aiSuggestions, setAiSuggestions] = useState<AISearchSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Fetch available brands
  const { data: brands = [] } = useQuery<string[]>({
    queryKey: ["/api/products/brands"],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/products/brands');
      return response;
    },
  });

  // Get AI search suggestions
  useEffect(() => {
    if (filters.query.length > 2) {
      const timeoutId = setTimeout(async () => {
        try {
          const response = await apiRequest('GET', `/api/ai/search-suggestions?q=${encodeURIComponent(filters.query)}`);
          setAiSuggestions(response.suggestions || []);
        } catch (error) {
          console.error('Failed to fetch AI suggestions:', error);
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    } else {
      setAiSuggestions([]);
    }
  }, [filters.query]);

  // Update active filters display
  useEffect(() => {
    const active = [];
    if (filters.categoryId) active.push('Category');
    if (filters.brandFilter.length > 0) active.push('Brand');
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 10000) active.push('Price Range');
    if (filters.rating > 0) active.push('Rating');
    if (filters.inStock) active.push('In Stock');
    if (filters.features.length > 0) active.push('Features');
    setActiveFilters(active);
    
    if (onFiltersChange) {
      onFiltersChange(filters);
    }
  }, [filters, onFiltersChange]);

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const params = new URLSearchParams();
      if (filters.query) params.append('q', filters.query);
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.brandFilter.length > 0) params.append('brands', filters.brandFilter.join(','));
      params.append('minPrice', filters.priceRange[0].toString());
      params.append('maxPrice', filters.priceRange[1].toString());
      if (filters.rating > 0) params.append('minRating', filters.rating.toString());
      if (filters.inStock) params.append('inStock', 'true');
      if (filters.features.length > 0) params.append('features', filters.features.join(','));
      params.append('sortBy', filters.sortBy);

      const response = await apiRequest('GET', `/api/products/search?${params}`);
      onSearch(response.products || []);
    } catch (error) {
      console.error('Search failed:', error);
      onSearch([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => {
    setFilters({
      query: '',
      categoryId: '',
      brandFilter: [],
      priceRange: [0, 10000],
      rating: 0,
      inStock: false,
      features: [],
      sortBy: 'relevance',
    });
  };

  const applySuggestion = (suggestion: AISearchSuggestion) => {
    setFilters(prev => ({
      ...prev,
      query: suggestion.query,
      categoryId: suggestion.category || prev.categoryId,
    }));
    setAiSuggestions([]);
  };

  const toggleFeature = (feature: string) => {
    setFilters(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const toggleBrand = (brand: string) => {
    setFilters(prev => ({
      ...prev,
      brandFilter: prev.brandFilter.includes(brand)
        ? prev.brandFilter.filter(b => b !== brand)
        : [...prev.brandFilter, brand]
    }));
  };

  return (
    <Card className="w-full" data-testid="advanced-search">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Advanced Search
          {activeFilters.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {activeFilters.length} filter{activeFilters.length !== 1 ? 's' : ''} active
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search Query */}
        <div className="space-y-2">
          <Label htmlFor="search-query">Search Products</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              id="search-query"
              value={filters.query}
              onChange={(e) => handleFilterChange('query', e.target.value)}
              placeholder="Enter product name, model, or keywords..."
              className="pl-10"
              data-testid="input-search-query"
            />
            {filters.query && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => handleFilterChange('query', '')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          {/* AI Suggestions */}
          {aiSuggestions.length > 0 && (
            <div className="border rounded-lg p-3 bg-blue-50">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">AI Suggestions</span>
              </div>
              <div className="space-y-1">
                {aiSuggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    className="h-auto p-2 justify-start text-left w-full"
                    onClick={() => applySuggestion(suggestion)}
                    data-testid={`button-ai-suggestion-${index}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm">{suggestion.query}</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-gray-500">
                          {Math.round(suggestion.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Filters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category Filter */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={filters.categoryId} onValueChange={(value) => handleFilterChange('categoryId', value)}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Sort By */}
          <div className="space-y-2">
            <Label>Sort By</Label>
            <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
              <SelectTrigger data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-3">
          <Label>Price Range: ${filters.priceRange[0]} - ${filters.priceRange[1]}</Label>
          <Slider
            value={filters.priceRange}
            onValueChange={(value) => handleFilterChange('priceRange', value)}
            max={10000}
            min={0}
            step={50}
            className="w-full"
            data-testid="slider-price-range"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>$0</span>
            <span>$10,000+</span>
          </div>
        </div>

        {/* Minimum Rating */}
        <div className="space-y-3">
          <Label>Minimum Rating</Label>
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3, 4, 5].map(rating => (
              <Button
                key={rating}
                variant={filters.rating === rating ? "default" : "outline"}
                size="sm"
                onClick={() => handleFilterChange('rating', rating)}
                className="flex items-center gap-1"
                data-testid={`button-rating-${rating}`}
              >
                {rating === 0 ? 'Any' : (
                  <>
                    {rating}
                    <Star className="h-3 w-3" />
                  </>
                )}
              </Button>
            ))}
          </div>
        </div>

        {/* Brands */}
        {brands.length > 0 && (
          <div className="space-y-3">
            <Label>Brands</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
              {brands.map(brand => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={filters.brandFilter.includes(brand)}
                    onCheckedChange={() => toggleBrand(brand)}
                    data-testid={`checkbox-brand-${brand.replace(/\s+/g, '-').toLowerCase()}`}
                  />
                  <Label htmlFor={`brand-${brand}`} className="text-sm cursor-pointer">
                    {brand}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="space-y-3">
          <Label>Features</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
            {HVAC_FEATURES.map(feature => (
              <div key={feature} className="flex items-center space-x-2">
                <Checkbox
                  id={`feature-${feature}`}
                  checked={filters.features.includes(feature)}
                  onCheckedChange={() => toggleFeature(feature)}
                  data-testid={`checkbox-feature-${feature.replace(/\s+/g, '-').toLowerCase()}`}
                />
                <Label htmlFor={`feature-${feature}`} className="text-sm cursor-pointer">
                  {feature}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Stock Status */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="in-stock"
            checked={filters.inStock}
            onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
            data-testid="checkbox-in-stock"
          />
          <Label htmlFor="in-stock" className="cursor-pointer">
            In Stock Only
          </Label>
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            onClick={handleSearch}
            disabled={isSearching}
            className="flex-1"
            data-testid="button-search"
          >
            {isSearching ? (
              <>
                <Filter className="h-4 w-4 mr-2 animate-pulse" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Search Products
              </>
            )}
          </Button>
          
          <Button 
            variant="outline" 
            onClick={clearAllFilters}
            disabled={activeFilters.length === 0}
            data-testid="button-clear-filters"
          >
            <X className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        </div>

        {/* Active Filters Summary */}
        {activeFilters.length > 0 && (
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Filter className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Active Filters</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeFilters.map(filterName => (
                <Badge key={filterName} variant="secondary" className="text-xs">
                  {filterName}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}