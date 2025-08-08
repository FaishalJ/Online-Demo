import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  FileText, 
  Calculator, 
  Send, 
  Download, 
  Printer, 
  Users,
  Clock,
  DollarSign
} from "lucide-react";
import type { Product } from "@/types";

interface QuoteItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  notes?: string;
}

interface QuoteData {
  customer: {
    name: string;
    company: string;
    email: string;
    phone: string;
    address: string;
  };
  project: {
    name: string;
    description: string;
    location: string;
    startDate: string;
    endDate: string;
  };
  items: QuoteItem[];
  terms: {
    validUntil: string;
    paymentTerms: string;
    deliveryTerms: string;
    warranty: string;
  };
  notes: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
}

interface QuoteGeneratorProps {
  selectedProducts?: Product[];
  onQuoteGenerated?: (quote: QuoteData) => void;
}

export function QuoteGenerator({ selectedProducts = [], onQuoteGenerated }: QuoteGeneratorProps) {
  const { toast } = useToast();
  const [quoteData, setQuoteData] = useState<QuoteData>({
    customer: {
      name: '',
      company: '',
      email: '',
      phone: '',
      address: '',
    },
    project: {
      name: '',
      description: '',
      location: '',
      startDate: '',
      endDate: '',
    },
    items: selectedProducts.map(product => ({
      product,
      quantity: 1,
      unitPrice: parseFloat(product.price),
      discount: 0,
      total: parseFloat(product.price),
      notes: ''
    })),
    terms: {
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentTerms: 'Net 30',
      deliveryTerms: 'FOB Destination',
      warranty: '1 Year Parts & Labor',
    },
    notes: '',
    subtotal: 0,
    tax: 0,
    total: 0,
    status: 'draft'
  });

  const generateQuoteMutation = useMutation({
    mutationFn: async (quote: QuoteData) => {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quote),
      });
      if (!response.ok) throw new Error('Failed to generate quote');
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Quote Generated",
        description: `Quote #${data.id} has been created successfully.`,
      });
      onQuoteGenerated?.(data);
    },
    onError: (error: any) => {
      toast({
        title: "Quote Generation Failed",
        description: error.message || "Failed to generate quote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateCustomer = (field: keyof QuoteData['customer'], value: string) => {
    setQuoteData(prev => ({
      ...prev,
      customer: { ...prev.customer, [field]: value }
    }));
  };

  const updateProject = (field: keyof QuoteData['project'], value: string) => {
    setQuoteData(prev => ({
      ...prev,
      project: { ...prev.project, [field]: value }
    }));
  };

  const updateItem = (index: number, field: keyof QuoteItem, value: any) => {
    setQuoteData(prev => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      
      // Recalculate total for this item
      if (field === 'quantity' || field === 'unitPrice' || field === 'discount') {
        const item = newItems[index];
        const baseTotal = item.quantity * item.unitPrice;
        const discountAmount = baseTotal * (item.discount / 100);
        item.total = baseTotal - discountAmount;
      }
      
      return { ...prev, items: newItems };
    });
  };

  const removeItem = (index: number) => {
    setQuoteData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const calculateTotals = () => {
    const subtotal = quoteData.items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    
    setQuoteData(prev => ({
      ...prev,
      subtotal,
      tax,
      total
    }));
  };

  // Recalculate totals whenever items change
  useState(() => {
    calculateTotals();
  });

  const handleGenerateQuote = () => {
    if (!quoteData.customer.name || !quoteData.customer.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in customer name and email before generating quote.",
        variant: "destructive",
      });
      return;
    }

    if (quoteData.items.length === 0) {
      toast({
        title: "No Items",
        description: "Please add at least one product to the quote.",
        variant: "destructive",
      });
      return;
    }

    calculateTotals();
    generateQuoteMutation.mutate(quoteData);
  };

  const handleSendQuote = () => {
    calculateTotals();
    const quoteToSend = { ...quoteData, status: 'sent' as const };
    generateQuoteMutation.mutate(quoteToSend);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="quote-generator">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Professional Quote Generator</h1>
            <p className="text-gray-600">Create detailed quotes for your HVAC projects</p>
          </div>
        </div>
        <Badge variant="secondary" className="text-sm">
          <Clock className="mr-1 h-3 w-3" />
          Valid until {new Date(quoteData.terms.validUntil).toLocaleDateString()}
        </Badge>
      </div>

      {/* Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Customer Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customer-name">Customer Name *</Label>
              <Input
                id="customer-name"
                value={quoteData.customer.name}
                onChange={(e) => updateCustomer('name', e.target.value)}
                placeholder="John Doe"
                data-testid="input-customer-name"
              />
            </div>
            <div>
              <Label htmlFor="customer-company">Company</Label>
              <Input
                id="customer-company"
                value={quoteData.customer.company}
                onChange={(e) => updateCustomer('company', e.target.value)}
                placeholder="ABC Contracting"
                data-testid="input-customer-company"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customer-email">Email *</Label>
              <Input
                id="customer-email"
                type="email"
                value={quoteData.customer.email}
                onChange={(e) => updateCustomer('email', e.target.value)}
                placeholder="john@abccontracting.com"
                data-testid="input-customer-email"
              />
            </div>
            <div>
              <Label htmlFor="customer-phone">Phone</Label>
              <Input
                id="customer-phone"
                value={quoteData.customer.phone}
                onChange={(e) => updateCustomer('phone', e.target.value)}
                placeholder="(555) 123-4567"
                data-testid="input-customer-phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="customer-address">Address</Label>
            <Textarea
              id="customer-address"
              value={quoteData.customer.address}
              onChange={(e) => updateCustomer('address', e.target.value)}
              placeholder="123 Main St, City, State, ZIP"
              data-testid="textarea-customer-address"
            />
          </div>
        </CardContent>
      </Card>

      {/* Project Information */}
      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                value={quoteData.project.name}
                onChange={(e) => updateProject('name', e.target.value)}
                placeholder="Office Building HVAC Installation"
                data-testid="input-project-name"
              />
            </div>
            <div>
              <Label htmlFor="project-location">Location</Label>
              <Input
                id="project-location"
                value={quoteData.project.location}
                onChange={(e) => updateProject('location', e.target.value)}
                placeholder="123 Business Ave, City, State"
                data-testid="input-project-location"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="project-description">Project Description</Label>
            <Textarea
              id="project-description"
              value={quoteData.project.description}
              onChange={(e) => updateProject('description', e.target.value)}
              placeholder="Complete HVAC system installation including..."
              data-testid="textarea-project-description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="project-start">Start Date</Label>
              <Input
                id="project-start"
                type="date"
                value={quoteData.project.startDate}
                onChange={(e) => updateProject('startDate', e.target.value)}
                data-testid="input-project-start"
              />
            </div>
            <div>
              <Label htmlFor="project-end">End Date</Label>
              <Input
                id="project-end"
                type="date"
                value={quoteData.project.endDate}
                onChange={(e) => updateProject('endDate', e.target.value)}
                data-testid="input-project-end"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quote Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Quote Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {quoteData.items.map((item, index) => (
              <div key={index} className="p-4 border rounded-lg" data-testid={`quote-item-${index}`}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Product Info */}
                  <div className="lg:col-span-5">
                    <h4 className="font-medium">{item.product.name}</h4>
                    <p className="text-sm text-gray-600">SKU: {item.product.sku}</p>
                    <p className="text-sm text-gray-600">Brand: {(item.product as any).brand}</p>
                  </div>

                  {/* Quantity */}
                  <div className="lg:col-span-1">
                    <Label className="text-xs">Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                      className="w-full"
                      data-testid={`input-quantity-${index}`}
                    />
                  </div>

                  {/* Unit Price */}
                  <div className="lg:col-span-2">
                    <Label className="text-xs">Unit Price</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      data-testid={`input-unit-price-${index}`}
                    />
                  </div>

                  {/* Discount */}
                  <div className="lg:col-span-1">
                    <Label className="text-xs">Disc %</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discount}
                      onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                      data-testid={`input-discount-${index}`}
                    />
                  </div>

                  {/* Total */}
                  <div className="lg:col-span-2">
                    <Label className="text-xs">Total</Label>
                    <div className="font-semibold text-green-600" data-testid={`total-${index}`}>
                      ${item.total.toFixed(2)}
                    </div>
                  </div>

                  {/* Remove */}
                  <div className="lg:col-span-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-700"
                      data-testid={`button-remove-item-${index}`}
                    >
                      Remove
                    </Button>
                  </div>
                </div>

                {/* Notes */}
                <div className="mt-3">
                  <Label className="text-xs">Item Notes</Label>
                  <Input
                    placeholder="Special notes for this item..."
                    value={item.notes || ''}
                    onChange={(e) => updateItem(index, 'notes', e.target.value)}
                    data-testid={`input-notes-${index}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quote Summary */}
      <Card className="bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Quote Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span data-testid="quote-subtotal">${quoteData.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%):</span>
              <span data-testid="quote-tax">${quoteData.tax.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-xl font-bold">
              <span>Total:</span>
              <span data-testid="quote-total">${quoteData.total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-end">
        <Button variant="outline" data-testid="button-save-draft">
          Save as Draft
        </Button>
        <Button variant="outline" data-testid="button-download-pdf">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
        <Button 
          onClick={handleGenerateQuote}
          disabled={generateQuoteMutation.isPending}
          data-testid="button-generate-quote"
        >
          {generateQuoteMutation.isPending ? "Generating..." : "Generate Quote"}
        </Button>
        <Button 
          onClick={handleSendQuote}
          disabled={generateQuoteMutation.isPending}
          className="bg-green-600 hover:bg-green-700"
          data-testid="button-send-quote"
        >
          <Send className="mr-2 h-4 w-4" />
          Send to Customer
        </Button>
      </div>
    </div>
  );
}