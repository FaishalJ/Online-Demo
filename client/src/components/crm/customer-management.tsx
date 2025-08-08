import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  DollarSign,
  FileText,
  Plus,
  Edit,
  Star,
  TrendingUp,
  Clock,
  Award,
  Target
} from "lucide-react";

interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  type: 'residential' | 'commercial' | 'industrial';
  status: 'active' | 'inactive' | 'prospect';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalPurchases: number;
  totalOrders: number;
  averageOrderValue: number;
  lastOrderDate: string;
  preferredTechnician: string;
  notes: string;
  equipment: Array<{
    id: string;
    type: string;
    model: string;
    serialNumber: string;
    installDate: string;
    warrantyExpires: string;
    location: string;
  }>;
  serviceHistory: Array<{
    id: string;
    date: string;
    type: 'maintenance' | 'repair' | 'installation';
    description: string;
    technician: string;
    cost: number;
  }>;
  createdAt: string;
}

export function CustomerManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterTier, setFilterTier] = useState("all");

  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ['/api/customers'],
    retry: false,
  });

  const createCustomerMutation = useMutation({
    mutationFn: async (customerData: Partial<Customer>) => {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData),
      });
      if (!response.ok) throw new Error('Failed to create customer');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Customer Created",
        description: "New customer has been added successfully.",
      });
    },
  });

  // Mock data for demonstration
  const mockCustomers: Customer[] = [
    {
      id: '1',
      name: 'John Smith',
      company: 'ABC Manufacturing Corp',
      email: 'john.smith@abcmfg.com',
      phone: '(555) 123-4567',
      address: {
        street: '123 Industrial Blvd',
        city: 'Manufacturing City',
        state: 'NY',
        zipCode: '12345'
      },
      type: 'commercial',
      status: 'active',
      tier: 'gold',
      totalPurchases: 125680.50,
      totalOrders: 23,
      averageOrderValue: 5464.80,
      lastOrderDate: '2025-07-15',
      preferredTechnician: 'Mike Rodriguez',
      notes: 'Key account - prefers same-day service. Annual maintenance contract holder.',
      equipment: [
        {
          id: 'eq1',
          type: 'Chiller',
          model: 'Carrier 30XA-120',
          serialNumber: 'CAR123456789',
          installDate: '2023-03-15',
          warrantyExpires: '2026-03-15',
          location: 'Main Production Floor'
        },
        {
          id: 'eq2',
          type: 'RTU',
          model: 'Trane Voyager 15 Ton',
          serialNumber: 'TRN987654321',
          installDate: '2023-06-20',
          warrantyExpires: '2026-06-20',
          location: 'Office Area'
        }
      ],
      serviceHistory: [
        {
          id: 'srv1',
          date: '2025-07-01',
          type: 'maintenance',
          description: 'Quarterly maintenance - filters replaced, system cleaned',
          technician: 'Mike Rodriguez',
          cost: 450.00
        },
        {
          id: 'srv2',
          date: '2025-05-15',
          type: 'repair',
          description: 'Replaced faulty compressor relay',
          technician: 'Tom Wilson',
          cost: 185.50
        }
      ],
      createdAt: '2023-01-15'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      company: 'Downtown Office Complex',
      email: 'facilities@downtownoffice.com',
      phone: '(555) 987-6543',
      address: {
        street: '456 Business Avenue',
        city: 'Downtown',
        state: 'CA',
        zipCode: '90210'
      },
      type: 'commercial',
      status: 'active',
      tier: 'silver',
      totalPurchases: 45230.25,
      totalOrders: 12,
      averageOrderValue: 3769.19,
      lastOrderDate: '2025-06-28',
      preferredTechnician: 'Sarah Davis',
      notes: 'Property management company. Handles multiple buildings.',
      equipment: [
        {
          id: 'eq3',
          type: 'Heat Pump',
          model: 'York YXV 20 SEER',
          serialNumber: 'YRK456789123',
          installDate: '2024-02-10',
          warrantyExpires: '2027-02-10',
          location: '3rd Floor North Wing'
        }
      ],
      serviceHistory: [
        {
          id: 'srv3',
          date: '2025-06-15',
          type: 'maintenance',
          description: 'Semi-annual inspection and tune-up',
          technician: 'Sarah Davis',
          cost: 320.00
        }
      ],
      createdAt: '2024-01-20'
    },
    {
      id: '3',
      name: 'Robert Wilson',
      company: 'Wilson Residence',
      email: 'rwilson@email.com',
      phone: '(555) 456-7890',
      address: {
        street: '789 Residential Lane',
        city: 'Suburbia',
        state: 'TX',
        zipCode: '78901'
      },
      type: 'residential',
      status: 'active',
      tier: 'bronze',
      totalPurchases: 8950.00,
      totalOrders: 3,
      averageOrderValue: 2983.33,
      lastOrderDate: '2025-04-12',
      preferredTechnician: 'James Brown',
      notes: 'Homeowner - prefers weekend appointments.',
      equipment: [
        {
          id: 'eq4',
          type: 'Split System',
          model: 'Goodman GSX16',
          serialNumber: 'GDM789123456',
          installDate: '2024-04-12',
          warrantyExpires: '2034-04-12',
          location: 'Main House'
        }
      ],
      serviceHistory: [
        {
          id: 'srv4',
          date: '2025-04-01',
          type: 'installation',
          description: 'New split system installation',
          technician: 'James Brown',
          cost: 4500.00
        }
      ],
      createdAt: '2024-04-01'
    }
  ];

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'platinum':
        return <Badge className="bg-purple-600">Platinum</Badge>;
      case 'gold':
        return <Badge className="bg-yellow-500">Gold</Badge>;
      case 'silver':
        return <Badge className="bg-gray-400">Silver</Badge>;
      case 'bronze':
        return <Badge variant="outline" className="border-orange-500 text-orange-600">Bronze</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-600">Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary">Inactive</Badge>;
      case 'prospect':
        return <Badge variant="outline" className="border-blue-500 text-blue-600">Prospect</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'commercial':
        return <Badge variant="default">Commercial</Badge>;
      case 'residential':
        return <Badge variant="outline">Residential</Badge>;
      case 'industrial':
        return <Badge className="bg-orange-600">Industrial</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const filteredCustomers = mockCustomers.filter(customer => {
    const matchesSearch = 
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || customer.type === filterType;
    const matchesTier = filterTier === 'all' || customer.tier === filterTier;
    
    return matchesSearch && matchesType && matchesTier;
  });

  const customerStats = {
    total: mockCustomers.length,
    active: mockCustomers.filter(c => c.status === 'active').length,
    commercial: mockCustomers.filter(c => c.type === 'commercial').length,
    residential: mockCustomers.filter(c => c.type === 'residential').length,
    totalRevenue: mockCustomers.reduce((sum, c) => sum + c.totalPurchases, 0),
    averageValue: mockCustomers.length > 0 
      ? mockCustomers.reduce((sum, c) => sum + c.averageOrderValue, 0) / mockCustomers.length 
      : 0
  };

  return (
    <div className="space-y-6" data-testid="customer-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Customer Relationship Management</h2>
          <p className="text-gray-600">Manage customer relationships, service history, and account details</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-customer">
              <Plus className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer Name</Label>
                  <Input placeholder="John Doe" data-testid="input-new-customer-name" />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input placeholder="ABC Company Inc." data-testid="input-new-company" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email</Label>
                  <Input type="email" placeholder="customer@company.com" data-testid="input-new-email" />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input placeholder="(555) 123-4567" data-testid="input-new-phone" />
                </div>
              </div>
              <div>
                <Label>Address</Label>
                <Input placeholder="123 Main Street, City, State 12345" data-testid="input-new-address" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer Type</Label>
                  <select className="w-full p-2 border rounded" data-testid="select-new-type">
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </div>
                <div>
                  <Label>Tier</Label>
                  <select className="w-full p-2 border rounded" data-testid="select-new-tier">
                    <option value="bronze">Bronze</option>
                    <option value="silver">Silver</option>
                    <option value="gold">Gold</option>
                    <option value="platinum">Platinum</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => createCustomerMutation.mutate({})}
                  data-testid="button-submit-customer"
                >
                  Add Customer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customerStats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Accounts</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{customerStats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commercial</CardTitle>
            <Building className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{customerStats.commercial}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Residential</CardTitle>
            <Users className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{customerStats.residential}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${customerStats.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${customerStats.averageValue.toFixed(0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search customers by name, company, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-customers"
          />
        </div>
        <select 
          className="p-2 border rounded"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          data-testid="select-filter-type"
        >
          <option value="all">All Types</option>
          <option value="commercial">Commercial</option>
          <option value="residential">Residential</option>
          <option value="industrial">Industrial</option>
        </select>
        <select 
          className="p-2 border rounded"
          value={filterTier}
          onChange={(e) => setFilterTier(e.target.value)}
          data-testid="select-filter-tier"
        >
          <option value="all">All Tiers</option>
          <option value="platinum">Platinum</option>
          <option value="gold">Gold</option>
          <option value="silver">Silver</option>
          <option value="bronze">Bronze</option>
        </select>
      </div>

      {/* Customer Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total Purchases</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Last Order</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow key={customer.id} data-testid={`customer-row-${customer.id}`}>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-sm text-gray-600">{customer.company}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Mail className="h-3 w-3" />
                        {customer.email}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Phone className="h-3 w-3" />
                        {customer.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getTypeBadge(customer.type)}
                  </TableCell>
                  <TableCell>
                    {getTierBadge(customer.tier)}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(customer.status)}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-green-600">
                      ${customer.totalPurchases.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      Avg: ${customer.averageOrderValue.toFixed(0)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{customer.totalOrders}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(customer.lastOrderDate).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedCustomer(customer)}
                      data-testid={`button-view-customer-${customer.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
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