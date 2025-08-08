import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Filter } from "lucide-react";

interface SearchFiltersProps {
  onFiltersChange: (filters: any) => void;
  categories: any[];
  brands: string[];
  isLoading?: boolean;
}

export function SearchFilters({ onFiltersChange, categories, brands, isLoading }: SearchFiltersProps) {
  const [filters, setFilters] = useState({
    priceRange: [0, 5000],
    brands: [] as string[],
    categories: [] as string[],
    inStock: false,
    efficiency: '',
    warranty: '',
  });

  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
    
    // Update active filters for display
    updateActiveFilters(newFilters);
  };

  const updateActiveFilters = (currentFilters: any) => {
    const active: string[] = [];
    
    if (currentFilters.priceRange[0] > 0 || currentFilters.priceRange[1] < 5000) {
      active.push(`Price: $${currentFilters.priceRange[0]}-$${currentFilters.priceRange[1]}`);
    }
    if (currentFilters.brands.length > 0) {
      active.push(`Brands: ${currentFilters.brands.join(', ')}`);
    }
    if (currentFilters.categories.length > 0) {
      active.push(`Categories: ${currentFilters.categories.length} selected`);
    }
    if (currentFilters.inStock) {
      active.push('In Stock Only');
    }
    if (currentFilters.efficiency) {
      active.push(`Efficiency: ${currentFilters.efficiency}+`);
    }
    if (currentFilters.warranty) {
      active.push(`Warranty: ${currentFilters.warranty}+`);
    }
    
    setActiveFilters(active);
  };

  const clearAllFilters = () => {
    const resetFilters = {
      priceRange: [0, 5000],
      brands: [],
      categories: [],
      inStock: false,
      efficiency: '',
      warranty: '',
    };
    setFilters(resetFilters);
    setActiveFilters([]);
    onFiltersChange(resetFilters);
  };

  const removeFilter = (filterToRemove: string) => {
    const newFilters = { ...filters };
    
    if (filterToRemove.startsWith('Price:')) {
      newFilters.priceRange = [0, 5000];
    } else if (filterToRemove.startsWith('Brands:')) {
      newFilters.brands = [];
    } else if (filterToRemove.startsWith('Categories:')) {
      newFilters.categories = [];
    } else if (filterToRemove === 'In Stock Only') {
      newFilters.inStock = false;
    } else if (filterToRemove.startsWith('Efficiency:')) {
      newFilters.efficiency = '';
    } else if (filterToRemove.startsWith('Warranty:')) {
      newFilters.warranty = '';
    }
    
    setFilters(newFilters);
    onFiltersChange(newFilters);
    updateActiveFilters(newFilters);
  };

  return (
    <div className="space-y-6" data-testid="search-filters">
      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Active Filters</CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearAllFilters}
                data-testid="button-clear-all-filters"
              >
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2">
              {activeFilters.map((filter, index) => (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="cursor-pointer"
                  onClick={() => removeFilter(filter)}
                  data-testid={`badge-active-filter-${index}`}
                >
                  {filter}
                  <X className="ml-1 h-3 w-3" />
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Price Range */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Price Range</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="px-2">
            <Slider
              value={filters.priceRange}
              onValueChange={(value) => handleFilterChange('priceRange', value)}
              max={5000}
              min={0}
              step={50}
              className="w-full"
              data-testid="slider-price-range"
            />
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span data-testid="text-price-min">${filters.priceRange[0]}</span>
            <span data-testid="text-price-max">${filters.priceRange[1]}</span>
          </div>
        </CardContent>
      </Card>

      {/* Brands */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Brands</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {brands.slice(0, 6).map((brand) => (
            <div key={brand} className="flex items-center space-x-2">
              <Checkbox
                id={`brand-${brand}`}
                checked={filters.brands.includes(brand)}
                onCheckedChange={(checked) => {
                  const newBrands = checked
                    ? [...filters.brands, brand]
                    : filters.brands.filter(b => b !== brand);
                  handleFilterChange('brands', newBrands);
                }}
                data-testid={`checkbox-brand-${brand.toLowerCase()}`}
              />
              <Label 
                htmlFor={`brand-${brand}`} 
                className="text-sm cursor-pointer"
                data-testid={`label-brand-${brand.toLowerCase()}`}
              >
                {brand}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Categories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.slice(0, 6).map((category) => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox
                id={`category-${category.id}`}
                checked={filters.categories.includes(category.id)}
                onCheckedChange={(checked) => {
                  const newCategories = checked
                    ? [...filters.categories, category.id]
                    : filters.categories.filter(c => c !== category.id);
                  handleFilterChange('categories', newCategories);
                }}
                data-testid={`checkbox-category-${category.slug}`}
              />
              <Label 
                htmlFor={`category-${category.id}`} 
                className="text-sm cursor-pointer"
                data-testid={`label-category-${category.slug}`}
              >
                {category.name}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Stock Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Availability</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="in-stock"
              checked={filters.inStock}
              onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
              data-testid="checkbox-in-stock"
            />
            <Label htmlFor="in-stock" className="text-sm cursor-pointer">
              In Stock Only
            </Label>
          </div>
        </CardContent>
      </Card>

      {/* Efficiency Rating */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Minimum Efficiency</CardTitle>
        </CardHeader>
        <CardContent>
          <Select 
            value={filters.efficiency} 
            onValueChange={(value) => handleFilterChange('efficiency', value)}
          >
            <SelectTrigger data-testid="select-efficiency">
              <SelectValue placeholder="Any efficiency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Any efficiency</SelectItem>
              <SelectItem value="14">14+ SEER</SelectItem>
              <SelectItem value="16">16+ SEER</SelectItem>
              <SelectItem value="18">18+ SEER</SelectItem>
              <SelectItem value="20">20+ SEER</SelectItem>
              <SelectItem value="90">90%+ AFUE</SelectItem>
              <SelectItem value="95">95%+ AFUE</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
    </div>
  );
}