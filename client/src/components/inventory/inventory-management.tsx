import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Edit, 
  BarChart3,
  Download,
  Upload,
  Search,
  Filter
} from "lucide-react";
import type { Product } from "@/types";

interface InventoryItem extends Product {
  reorderLevel: number;
  reorderQuantity: number;
  lastRestocked: string;
  turnoverRate: number;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'discontinued';
}

export function InventoryManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: inventoryItems = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ['/api/inventory'],
    retry: false,
  });

  const updateStockMutation = useMutation({
    mutationFn: async ({ productId, quantity, operation }: { 
      productId: string; 
      quantity: number; 
      operation: 'add' | 'subtract' | 'set' 
    }) => {
      const response = await fetch(`/api/inventory/${productId}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity, operation }),
      });
      if (!response.ok) throw new Error('Failed to update stock');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      toast({
        title: "Stock Updated",
        description: "Inventory levels have been updated successfully.",
      });
    },
  });

  const setReorderLevelMutation = useMutation({
    mutationFn: async ({ productId, reorderLevel, reorderQuantity }: {
      productId: string;
      reorderLevel: number;
      reorderQuantity: number;
    }) => {
      const response = await fetch(`/api/inventory/${productId}/reorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reorderLevel, reorderQuantity }),
      });
      if (!response.ok) throw new Error('Failed to set reorder level');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setIsDialogOpen(false);
      toast({
        title: "Reorder Level Set",
        description: "Automatic reorder settings have been updated.",
      });
    },
  });

  // Mock data for demo
  const mockInventoryItems: InventoryItem[] = [
    {
      id: '1',
      name: 'Carrier 24ACC636A003 Performance 16 Central Air Conditioner',
      brand: 'Carrier',
      sku: 'CAR-24ACC636A003',
      price: '1599.99',
      stockQuantity: 15,
      reorderLevel: 5,
      reorderQuantity: 20,
      lastRestocked: '2025-07-15',
      turnoverRate: 8.5,
      status: 'in-stock',
      categoryId: 'air-conditioners',
      description: 'High-efficiency central air conditioning unit',
      imageUrl: null,
      specifications: { seer: '16', tonnage: '3', voltage: '240V' },
      features: ['Energy Star', 'Quiet Operation'],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2',
      name: 'Trane XR13 Heat Pump',
      brand: 'Trane',
      sku: 'TRN-XR13HP',
      price: '1899.99',
      stockQuantity: 3,
      reorderLevel: 5,
      reorderQuantity: 15,
      lastRestocked: '2025-07-10',
      turnoverRate: 6.2,
      status: 'low-stock',
      categoryId: 'heat-pumps',
      description: 'Efficient heat pump system',
      imageUrl: null,
      specifications: { seer: '13', tonnage: '3', voltage: '240V' },
      features: ['Heat Pump', 'Variable Speed'],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '3',
      name: 'York YXV 20 SEER Variable Capacity Heat Pump',
      brand: 'York',
      sku: 'YRK-YXV20',
      price: '2299.99',
      stockQuantity: 0,
      reorderLevel: 3,
      reorderQuantity: 10,
      lastRestocked: '2025-06-28',
      turnoverRate: 4.1,
      status: 'out-of-stock',
      categoryId: 'heat-pumps',
      description: 'High-efficiency variable capacity heat pump',
      imageUrl: null,
      specifications: { seer: '20', tonnage: '3', voltage: '240V' },
      features: ['Variable Capacity', 'Smart Controls'],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const getStatusBadge = (status: string, quantity: number) => {
    switch (status) {
      case 'in-stock':
        return <Badge variant="default">In Stock ({quantity})</Badge>;
      case 'low-stock':
        return <Badge variant="secondary">Low Stock ({quantity})</Badge>;
      case 'out-of-stock':
        return <Badge variant="destructive">Out of Stock</Badge>;
      case 'discontinued':
        return <Badge variant="outline">Discontinued</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const filteredItems = mockInventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.brand.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const lowStockItems = mockInventoryItems.filter(item => 
    item.stockQuantity !== null && 
    item.stockQuantity <= item.reorderLevel
  );

  const totalValue = mockInventoryItems.reduce((sum, item) => 
    sum + (parseFloat(item.price) * (item.stockQuantity || 0)), 0
  );

  return (
    <div className="space-y-6" data-testid="inventory-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Inventory Management</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockInventoryItems.length}</div>
            <p className="text-xs text-muted-foreground">Active products</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <p className="text-xs text-muted-foreground">Inventory worth</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Turnover</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6.3x</div>
            <p className="text-xs text-muted-foreground">Per year</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products by name, SKU, or brand..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-inventory"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="in-stock">In Stock</SelectItem>
            <SelectItem value="low-stock">Low Stock</SelectItem>
            <SelectItem value="out-of-stock">Out of Stock</SelectItem>
            <SelectItem value="discontinued">Discontinued</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Reorder Level</TableHead>
                <TableHead>Turnover</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id} data-testid={`inventory-row-${item.id}`}>
                  <TableCell>
                    <div className="max-w-xs">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Last restocked: {new Date(item.lastRestocked).toLocaleDateString()}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                  <TableCell>{item.brand}</TableCell>
                  <TableCell>${parseFloat(item.price).toFixed(2)}</TableCell>
                  <TableCell>
                    {getStatusBadge(item.status, item.stockQuantity || 0)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      Min: {item.reorderLevel}
                      <br />
                      Order: {item.reorderQuantity}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {item.turnoverRate >= 6 ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      {item.turnoverRate}x
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedItem(item)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Update Inventory - {item.name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Current Stock: {item.stockQuantity}</Label>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Reorder Level</Label>
                                <Input 
                                  type="number" 
                                  defaultValue={item.reorderLevel}
                                  data-testid="input-reorder-level"
                                />
                              </div>
                              <div>
                                <Label>Reorder Quantity</Label>
                                <Input 
                                  type="number" 
                                  defaultValue={item.reorderQuantity}
                                  data-testid="input-reorder-quantity"
                                />
                              </div>
                            </div>
                            <Button 
                              onClick={() => {
                                setReorderLevelMutation.mutate({
                                  productId: item.id,
                                  reorderLevel: item.reorderLevel,
                                  reorderQuantity: item.reorderQuantity
                                });
                              }}
                              data-testid="button-update-reorder"
                            >
                              Update Settings
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}