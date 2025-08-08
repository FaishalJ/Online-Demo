import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Filter, X, Zap, Thermometer, Wind, Wrench } from "lucide-react";

interface AdvancedSearchProps {
  onSearch: (searchParams: any) => void;
  categories: any[];
  brands: string[];
}

export function AdvancedSearch({ onSearch, categories, brands }: AdvancedSearchProps) {
  const [searchParams, setSearchParams] = useState({
    keywords: '',
    category: '',
    brand: '',
    priceMin: 0,
    priceMax: 10000,
    efficiency: '',
    capacity: '',
    voltage: '',
    features: [] as string[],
    applications: [] as string[],
    inStock: false,
    newProducts: false,
    onSale: false
  });

  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = () => {
    onSearch(searchParams);
    setIsOpen(false);
  };

  const resetFilters = () => {
    setSearchParams({
      keywords: '',
      category: '',
      brand: '',
      priceMin: 0,
      priceMax: 10000,
      efficiency: '',
      capacity: '',
      voltage: '',
      features: [],
      applications: [],
      inStock: false,
      newProducts: false,
      onSale: false
    });
  };

  const updateParam = (key: string, value: any) => {
    setSearchParams(prev => ({ ...prev, [key]: value }));
  };

  const toggleArrayParam = (key: 'features' | 'applications', value: string) => {
    setSearchParams(prev => ({
      ...prev,
      [key]: prev[key].includes(value) 
        ? prev[key].filter(item => item !== value)
        : [...prev[key], value]
    }));
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchParams.keywords) count++;
    if (searchParams.category) count++;
    if (searchParams.brand) count++;
    if (searchParams.priceMin > 0 || searchParams.priceMax < 10000) count++;
    if (searchParams.efficiency) count++;
    if (searchParams.capacity) count++;
    if (searchParams.voltage) count++;
    if (searchParams.features.length > 0) count++;
    if (searchParams.applications.length > 0) count++;
    if (searchParams.inStock || searchParams.newProducts || searchParams.onSale) count++;
    return count;
  };

  const hvacFeatures = [
    'Variable Speed', 'Energy Star', 'Smart Controls', 'Quiet Operation',
    'Multi-Zone', 'Heat Pump', 'Inverter Technology', 'Wi-Fi Enabled'
  ];

  const hvacApplications = [
    'Residential', 'Commercial', 'Industrial', 'Retail',
    'Healthcare', 'Education', 'Hospitality', 'Data Centers'
  ];

  const capacityOptions = [
    '1-2 Tons', '2-3 Tons', '3-4 Tons', '4-5 Tons', '5+ Tons',
    '10-20 kW', '20-50 kW', '50-100 kW', '100+ kW'
  ];

  const voltageOptions = [
    '110V', '220V', '240V', '480V', '208V'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="relative" data-testid="button-advanced-search">
          <Filter className="mr-2 h-4 w-4" />
          Advanced Search
          {getActiveFiltersCount() > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {getActiveFiltersCount()}
            </Badge>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Advanced HVAC Product Search
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Keywords & Basic Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Search</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="keywords">Keywords</Label>
                  <Input
                    id="keywords"
                    placeholder="e.g., heat pump, air conditioner"
                    value={searchParams.keywords}
                    onChange={(e) => updateParam('keywords', e.target.value)}
                    data-testid="input-keywords"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={searchParams.category} onValueChange={(value) => updateParam('category', value)}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Categories</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Brand</Label>
                  <Select value={searchParams.brand} onValueChange={(value) => updateParam('brand', value)}>
                    <SelectTrigger data-testid="select-brand">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Brands</SelectItem>
                      {brands.map(brand => (
                        <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Price Range */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Thermometer className="h-4 w-4" />
                Price Range
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="px-2">
                <Slider
                  value={[searchParams.priceMin, searchParams.priceMax]}
                  onValueChange={([min, max]) => {
                    updateParam('priceMin', min);
                    updateParam('priceMax', max);
                  }}
                  max={10000}
                  min={0}
                  step={100}
                  className="w-full"
                  data-testid="slider-price"
                />
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>${searchParams.priceMin.toLocaleString()}</span>
                <span>${searchParams.priceMax.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Technical Specifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Technical Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Efficiency Rating</Label>
                  <Select value={searchParams.efficiency} onValueChange={(value) => updateParam('efficiency', value)}>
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
                </div>
                <div>
                  <Label>Capacity</Label>
                  <Select value={searchParams.capacity} onValueChange={(value) => updateParam('capacity', value)}>
                    <SelectTrigger data-testid="select-capacity">
                      <SelectValue placeholder="Any capacity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any capacity</SelectItem>
                      {capacityOptions.map(capacity => (
                        <SelectItem key={capacity} value={capacity}>{capacity}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Voltage</Label>
                  <Select value={searchParams.voltage} onValueChange={(value) => updateParam('voltage', value)}>
                    <SelectTrigger data-testid="select-voltage">
                      <SelectValue placeholder="Any voltage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any voltage</SelectItem>
                      {voltageOptions.map(voltage => (
                        <SelectItem key={voltage} value={voltage}>{voltage}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Wind className="h-4 w-4" />
                Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {hvacFeatures.map(feature => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Checkbox
                      id={`feature-${feature}`}
                      checked={searchParams.features.includes(feature)}
                      onCheckedChange={() => toggleArrayParam('features', feature)}
                      data-testid={`checkbox-feature-${feature.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <Label htmlFor={`feature-${feature}`} className="text-sm">
                      {feature}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Applications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Applications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {hvacApplications.map(application => (
                  <div key={application} className="flex items-center space-x-2">
                    <Checkbox
                      id={`app-${application}`}
                      checked={searchParams.applications.includes(application)}
                      onCheckedChange={() => toggleArrayParam('applications', application)}
                      data-testid={`checkbox-application-${application.toLowerCase()}`}
                    />
                    <Label htmlFor={`app-${application}`} className="text-sm">
                      {application}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Additional Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Additional Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="in-stock"
                    checked={searchParams.inStock}
                    onCheckedChange={(checked) => updateParam('inStock', checked)}
                    data-testid="checkbox-in-stock"
                  />
                  <Label htmlFor="in-stock">In Stock Only</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="new-products"
                    checked={searchParams.newProducts}
                    onCheckedChange={(checked) => updateParam('newProducts', checked)}
                    data-testid="checkbox-new-products"
                  />
                  <Label htmlFor="new-products">New Products</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="on-sale"
                    checked={searchParams.onSale}
                    onCheckedChange={(checked) => updateParam('onSale', checked)}
                    data-testid="checkbox-on-sale"
                  />
                  <Label htmlFor="on-sale">On Sale</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={resetFilters}
              data-testid="button-reset-filters"
            >
              Reset All Filters
            </Button>
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                onClick={() => setIsOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSearch}
                data-testid="button-apply-search"
              >
                Apply Search ({getActiveFiltersCount()} filters)
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}