import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Wrench, 
  Calendar, 
  MapPin, 
  Clock, 
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  Phone,
  Mail,
  FileText
} from "lucide-react";

interface ServiceTicket {
  id: string;
  ticketNumber: string;
  customer: {
    name: string;
    company: string;
    phone: string;
    email: string;
    address: string;
  };
  equipment: {
    type: string;
    model: string;
    serialNumber: string;
    location: string;
  };
  issue: {
    priority: 'low' | 'medium' | 'high' | 'critical';
    category: string;
    description: string;
    reportedBy: string;
    reportedAt: string;
  };
  assignment: {
    technician: string;
    scheduledDate: string;
    estimatedDuration: number;
    status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  };
  resolution: {
    description: string;
    partsUsed: Array<{
      partNumber: string;
      description: string;
      quantity: number;
      cost: number;
    }>;
    laborHours: number;
    totalCost: number;
  };
  warranty: {
    covered: boolean;
    validUntil?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export function ServiceManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const { data: serviceTickets = [], isLoading } = useQuery<ServiceTicket[]>({
    queryKey: ['/api/service-tickets'],
    retry: false,
  });

  const createTicketMutation = useMutation({
    mutationFn: async (ticketData: Partial<ServiceTicket>) => {
      const response = await fetch('/api/service-tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData),
      });
      if (!response.ok) throw new Error('Failed to create service ticket');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-tickets'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Service Ticket Created",
        description: "New service ticket has been created successfully.",
      });
    },
  });

  const updateTicketMutation = useMutation({
    mutationFn: async ({ ticketId, updates }: { ticketId: string; updates: any }) => {
      const response = await fetch(`/api/service-tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update service ticket');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-tickets'] });
      toast({
        title: "Ticket Updated",
        description: "Service ticket has been updated successfully.",
      });
    },
  });

  // Mock data for demonstration
  const mockServiceTickets: ServiceTicket[] = [
    {
      id: '1',
      ticketNumber: 'SRV-2025-001',
      customer: {
        name: 'John Smith',
        company: 'ABC Manufacturing',
        phone: '(555) 123-4567',
        email: 'john.smith@abcmfg.com',
        address: '123 Industrial Blvd, Manufacturing City, ST 12345'
      },
      equipment: {
        type: 'Chiller',
        model: 'Carrier 30XA-120',
        serialNumber: 'CAR123456789',
        location: 'Main Production Floor'
      },
      issue: {
        priority: 'high',
        category: 'Refrigeration',
        description: 'Chiller not maintaining proper temperature. System running continuously but temperature rising.',
        reportedBy: 'Maintenance Manager',
        reportedAt: '2025-08-08T09:30:00Z'
      },
      assignment: {
        technician: 'Mike Rodriguez',
        scheduledDate: '2025-08-09T08:00:00Z',
        estimatedDuration: 4,
        status: 'scheduled'
      },
      resolution: {
        description: '',
        partsUsed: [],
        laborHours: 0,
        totalCost: 0
      },
      warranty: {
        covered: true,
        validUntil: '2026-03-15'
      },
      createdAt: '2025-08-08T09:35:00Z',
      updatedAt: '2025-08-08T09:35:00Z'
    },
    {
      id: '2',
      ticketNumber: 'SRV-2025-002',
      customer: {
        name: 'Sarah Johnson',
        company: 'Downtown Office Complex',
        phone: '(555) 987-6543',
        email: 'facilities@downtownoffice.com',
        address: '456 Business Ave, Downtown, ST 12346'
      },
      equipment: {
        type: 'RTU',
        model: 'Trane Voyager 15 Ton',
        serialNumber: 'TRN987654321',
        location: '3rd Floor - North Wing'
      },
      issue: {
        priority: 'medium',
        category: 'Air Conditioning',
        description: 'Unit making loud grinding noise during startup. Cooling performance seems normal.',
        reportedBy: 'Tenant Representative',
        reportedAt: '2025-08-07T14:15:00Z'
      },
      assignment: {
        technician: 'Tom Wilson',
        scheduledDate: '2025-08-08T13:00:00Z',
        estimatedDuration: 2,
        status: 'in-progress'
      },
      resolution: {
        description: 'Replaced worn fan bearing. Lubricated all moving parts.',
        partsUsed: [
          {
            partNumber: 'BRG-001',
            description: 'Fan Bearing Assembly',
            quantity: 1,
            cost: 45.99
          }
        ],
        laborHours: 1.5,
        totalCost: 195.99
      },
      warranty: {
        covered: false
      },
      createdAt: '2025-08-07T14:20:00Z',
      updatedAt: '2025-08-08T15:30:00Z'
    }
  ];

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <Badge variant="destructive">Critical</Badge>;
      case 'high':
        return <Badge variant="destructive" className="bg-orange-600">High</Badge>;
      case 'medium':
        return <Badge variant="default">Medium</Badge>;
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return (
          <Badge variant="outline" className="text-blue-600">
            <Calendar className="mr-1 h-3 w-3" />
            Scheduled
          </Badge>
        );
      case 'in-progress':
        return (
          <Badge variant="default" className="bg-yellow-600">
            <Clock className="mr-1 h-3 w-3" />
            In Progress
          </Badge>
        );
      case 'completed':
        return (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle className="mr-1 h-3 w-3" />
            Completed
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" />
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const filteredTickets = mockServiceTickets.filter(ticket => {
    const matchesStatus = filterStatus === 'all' || ticket.assignment.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.issue.priority === filterPriority;
    return matchesStatus && matchesPriority;
  });

  const ticketStats = {
    total: mockServiceTickets.length,
    scheduled: mockServiceTickets.filter(t => t.assignment.status === 'scheduled').length,
    inProgress: mockServiceTickets.filter(t => t.assignment.status === 'in-progress').length,
    completed: mockServiceTickets.filter(t => t.assignment.status === 'completed').length,
    critical: mockServiceTickets.filter(t => t.issue.priority === 'critical').length
  };

  return (
    <div className="space-y-6" data-testid="service-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Service Management</h2>
          <p className="text-gray-600">Track and manage HVAC service requests and maintenance</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-ticket">
              <Plus className="mr-2 h-4 w-4" />
              Create Service Ticket
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Service Ticket</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer Name</Label>
                  <Input placeholder="John Doe" data-testid="input-customer-name" />
                </div>
                <div>
                  <Label>Company</Label>
                  <Input placeholder="ABC Company" data-testid="input-company" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Phone</Label>
                  <Input placeholder="(555) 123-4567" data-testid="input-phone" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input type="email" placeholder="customer@company.com" data-testid="input-email" />
                </div>
              </div>
              <div>
                <Label>Equipment Type</Label>
                <Select>
                  <SelectTrigger data-testid="select-equipment-type">
                    <SelectValue placeholder="Select equipment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chiller">Chiller</SelectItem>
                    <SelectItem value="rtu">Rooftop Unit (RTU)</SelectItem>
                    <SelectItem value="split-system">Split System</SelectItem>
                    <SelectItem value="heat-pump">Heat Pump</SelectItem>
                    <SelectItem value="furnace">Furnace</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Issue Description</Label>
                <Textarea 
                  placeholder="Describe the problem in detail..."
                  data-testid="textarea-issue-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Priority</Label>
                  <Select>
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Technician</Label>
                  <Select>
                    <SelectTrigger data-testid="select-technician">
                      <SelectValue placeholder="Assign technician" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mike">Mike Rodriguez</SelectItem>
                      <SelectItem value="tom">Tom Wilson</SelectItem>
                      <SelectItem value="sarah">Sarah Davis</SelectItem>
                      <SelectItem value="james">James Brown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => createTicketMutation.mutate({})}
                  data-testid="button-submit-ticket"
                >
                  Create Ticket
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ticketStats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{ticketStats.scheduled}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{ticketStats.inProgress}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{ticketStats.completed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{ticketStats.critical}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Service Tickets Table */}
      <Card>
        <CardHeader>
          <CardTitle>Service Tickets</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Equipment</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Scheduled</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.map((ticket) => (
                <TableRow key={ticket.id} data-testid={`service-ticket-${ticket.id}`}>
                  <TableCell className="font-mono text-sm">
                    {ticket.ticketNumber}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{ticket.customer.name}</p>
                      <p className="text-sm text-gray-600">{ticket.customer.company}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{ticket.equipment.type}</p>
                      <p className="text-sm text-gray-600">{ticket.equipment.model}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs">
                      <p className="text-sm truncate">{ticket.issue.description}</p>
                      <p className="text-xs text-gray-500">{ticket.issue.category}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getPriorityBadge(ticket.issue.priority)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {ticket.assignment.technician}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(ticket.assignment.status)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(ticket.assignment.scheduledDate).toLocaleDateString()}
                      <br />
                      <span className="text-gray-500">
                        {new Date(ticket.assignment.scheduledDate).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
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