import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { FileUp, Download, Upload, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface BulkProductManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ImportResult {
  success: boolean;
  message: string;
  processed: number;
  errors: string[];
}

export default function BulkProductManager({ isOpen, onClose }: BulkProductManagerProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [csvData, setCsvData] = useState("");
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const bulkImportMutation = useMutation({
    mutationFn: async (csvContent: string) => {
      return await apiRequest("POST", "/api/products/bulk-import", { csvContent });
    },
    onSuccess: (data) => {
      setImportResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Import completed",
        description: `Processed ${data.processed} products`,
      });
    },
    onError: () => {
      toast({
        title: "Import failed",
        description: "Failed to import products. Please check the format and try again.",
        variant: "destructive",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("GET", "/api/products/export");
    },
    onSuccess: (data) => {
      // Create and download CSV file
      const blob = new Blob([data.csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `products-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export completed",
        description: `Exported ${data.count} products`,
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to export products. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImport = () => {
    if (!csvData.trim()) {
      toast({
        title: "No data",
        description: "Please paste CSV data before importing.",
        variant: "destructive",
      });
      return;
    }
    bulkImportMutation.mutate(csvData);
  };

  const handleExport = () => {
    exportMutation.mutate();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCsvData(e.target?.result as string);
      };
      reader.readAsText(file);
    } else {
      toast({
        title: "Invalid file",
        description: "Please select a valid CSV file.",
        variant: "destructive",
      });
    }
  };

  const sampleCsvData = `name,sku,price,categoryId,brand,stockQuantity,description
"Central Air Conditioner 3 Ton","AC-3TON-001",2499.99,category-id,Carrier,10,"High-efficiency central air conditioning unit"
"Furnace Gas 80% AFUE","FURN-80-002",1899.99,category-id,Trane,5,"Natural gas furnace with 80% efficiency"
"Heat Pump 2 Ton","HP-2TON-003",3299.99,category-id,Lennox,8,"Energy-efficient heat pump system"`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileUp className="h-5 w-5" />
            <span>Bulk Product Management</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tab Selection */}
          <div className="flex space-x-2 border-b">
            <Button
              variant={activeTab === 'import' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('import')}
              className="px-4 py-2"
            >
              <Upload className="mr-2 h-4 w-4" />
              Import Products
            </Button>
            <Button
              variant={activeTab === 'export' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('export')}
              className="px-4 py-2"
            >
              <Download className="mr-2 h-4 w-4" />
              Export Products
            </Button>
          </div>

          {/* Import Tab */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Import Products from CSV</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="csv-file">Upload CSV File</Label>
                    <Input
                      id="csv-file"
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="csv-data">Or Paste CSV Data</Label>
                    <Textarea
                      id="csv-data"
                      value={csvData}
                      onChange={(e) => setCsvData(e.target.value)}
                      placeholder="Paste CSV data here..."
                      className="mt-1 h-32"
                    />
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      onClick={handleImport}
                      disabled={bulkImportMutation.isPending}
                      className="flex-1"
                    >
                      {bulkImportMutation.isPending ? "Importing..." : "Import Products"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setCsvData(sampleCsvData)}
                    >
                      Use Sample Data
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Import Results */}
              {importResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      {importResult.success ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span>Import Results</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p><strong>Status:</strong> {importResult.success ? 'Success' : 'Failed'}</p>
                      <p><strong>Processed:</strong> {importResult.processed} products</p>
                      <p><strong>Message:</strong> {importResult.message}</p>
                      
                      {importResult.errors.length > 0 && (
                        <div>
                          <Label className="text-red-600">Errors:</Label>
                          <ul className="mt-1 text-sm text-red-600 space-y-1">
                            {importResult.errors.map((error, index) => (
                              <li key={index}>• {error}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* CSV Format Guide */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5" />
                    <span>CSV Format Guide</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Your CSV file must include these columns in order:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <Badge variant="outline">name</Badge>
                      <Badge variant="outline">sku</Badge>
                      <Badge variant="outline">price</Badge>
                      <Badge variant="outline">categoryId</Badge>
                      <Badge variant="outline">brand</Badge>
                      <Badge variant="outline">stockQuantity</Badge>
                      <Badge variant="outline">description</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Export Tab */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Export Products to CSV</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-600">
                      Export all products to a CSV file for backup or editing in spreadsheet applications.
                    </p>
                    <Button
                      onClick={handleExport}
                      disabled={exportMutation.isPending}
                      className="w-full"
                    >
                      {exportMutation.isPending ? "Exporting..." : "Export All Products"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}