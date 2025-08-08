import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package,
  BarChart3,
  PieChart,
  Download,
  Calendar
} from "lucide-react";
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface MetricsData {
  totalRevenue: number;
  revenueChange: number;
  totalOrders: number;
  ordersChange: number;
  totalCustomers: number;
  customersChange: number;
  averageOrderValue: number;
  aovChange: number;
  topProducts: Array<{
    id: string;
    name: string;
    sales: number;
    revenue: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    value: number;
    percentage: number;
  }>;
  salesTrend: Array<{
    date: string;
    sales: number;
    orders: number;
  }>;
}

export function DashboardMetrics() {
  const [timeRange, setTimeRange] = useState('30');
  
  const { data: metrics, isLoading } = useQuery<MetricsData>({
    queryKey: ['/api/analytics/dashboard', timeRange],
    retry: false,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  const MetricCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    format = 'number' 
  }: {
    title: string;
    value: number;
    change?: number;
    icon: any;
    format?: 'currency' | 'number';
  }) => (
    <Card data-testid={`metric-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {format === 'currency' ? formatCurrency(value) : value.toLocaleString()}
        </div>
        {change !== undefined && (
          <div className={`flex items-center text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? (
              <TrendingUp className="mr-1 h-3 w-3" />
            ) : (
              <TrendingDown className="mr-1 h-3 w-3" />
            )}
            {formatPercentage(change)} from last period
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Mock data for demo purposes
  const mockMetrics: MetricsData = {
    totalRevenue: 125400,
    revenueChange: 12.5,
    totalOrders: 348,
    ordersChange: 8.2,
    totalCustomers: 234,
    customersChange: 15.1,
    averageOrderValue: 360.34,
    aovChange: 4.7,
    topProducts: [
      { id: '1', name: 'Carrier 24ACC636A003 Performance 16 Central Air Conditioner', sales: 45, revenue: 67500 },
      { id: '2', name: 'Trane XR13 Heat Pump', sales: 32, revenue: 48000 },
      { id: '3', name: 'York YXV 20 SEER Variable Capacity Heat Pump', sales: 28, revenue: 42000 },
      { id: '4', name: 'Goodman GSX16 Split System Air Conditioner', sales: 25, revenue: 25000 },
      { id: '5', name: 'Lennox XP25 Heat Pump', sales: 22, revenue: 44000 }
    ],
    categoryBreakdown: [
      { category: 'Air Conditioners', value: 45200, percentage: 36.1 },
      { category: 'Heat Pumps', value: 38600, percentage: 30.8 },
      { category: 'Furnaces', value: 25400, percentage: 20.3 },
      { category: 'Parts & Accessories', value: 16200, percentage: 12.9 }
    ],
    salesTrend: [
      { date: '2025-07-01', sales: 12500, orders: 35 },
      { date: '2025-07-08', sales: 15200, orders: 42 },
      { date: '2025-07-15', sales: 18600, orders: 48 },
      { date: '2025-07-22', sales: 22100, orders: 55 },
      { date: '2025-07-29', sales: 19800, orders: 51 },
      { date: '2025-08-05', sales: 21400, orders: 58 }
    ]
  };

  const salesChartData = {
    labels: mockMetrics.salesTrend.map(item => 
      new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Revenue ($)',
        data: mockMetrics.salesTrend.map(item => item.sales),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const categoryChartData = {
    labels: mockMetrics.categoryBreakdown.map(item => item.category),
    datasets: [
      {
        data: mockMetrics.categoryBreakdown.map(item => item.value),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  return (
    <div className="space-y-6" data-testid="dashboard-metrics">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h2>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40" data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" data-testid="button-export-report">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={mockMetrics.totalRevenue}
          change={mockMetrics.revenueChange}
          icon={DollarSign}
          format="currency"
        />
        <MetricCard
          title="Total Orders"
          value={mockMetrics.totalOrders}
          change={mockMetrics.ordersChange}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Total Customers"
          value={mockMetrics.totalCustomers}
          change={mockMetrics.customersChange}
          icon={Users}
        />
        <MetricCard
          title="Avg Order Value"
          value={mockMetrics.averageOrderValue}
          change={mockMetrics.aovChange}
          icon={Package}
          format="currency"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Sales Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Sales Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Line data={salesChartData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Sales by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Pie data={categoryChartData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle>Top Selling Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockMetrics.topProducts.map((product, index) => (
              <div 
                key={product.id} 
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                data-testid={`top-product-${index}`}
              >
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="min-w-[2rem] justify-center">
                    #{index + 1}
                  </Badge>
                  <div>
                    <p className="font-medium text-sm">{product.name}</p>
                    <p className="text-xs text-gray-600">{product.sales} units sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(product.revenue)}</p>
                  <p className="text-xs text-gray-600">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}