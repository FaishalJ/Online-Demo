import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Mail, Send, Check, X } from "lucide-react";

export function EmailTesting() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedEmailType, setSelectedEmailType] = useState<string>("");

  const testEmailMutation = useMutation({
    mutationFn: async (emailType: string) => {
      const response = await apiRequest("POST", "/api/test-email", { type: emailType });
      return await response.json();
    },
    onSuccess: (data: any) => {
      if (data.success) {
        toast({
          title: "Test Email Sent",
          description: "Check your inbox for the test email.",
        });
      } else {
        toast({
          title: "Email Failed",
          description: "Failed to send test email. Check server logs.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error('Email test error:', error);
      toast({
        title: "Error",
        description: "Failed to send test email. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendTestEmail = () => {
    if (!selectedEmailType) {
      toast({
        title: "No Email Type Selected",
        description: "Please select an email type to test.",
        variant: "destructive",
      });
      return;
    }

    testEmailMutation.mutate(selectedEmailType);
  };

  const emailTypes = [
    { value: "welcome", label: "Welcome Email", description: "New user welcome message" },
    { value: "order", label: "Order Confirmation", description: "Order confirmation with mock data" },
    { value: "stock", label: "Stock Alert", description: "Low inventory alert for admins" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Email System Testing
        </CardTitle>
        <p className="text-sm text-gray-600">
          Test email notifications to ensure proper delivery and formatting.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Email Type</label>
            <Select value={selectedEmailType} onValueChange={setSelectedEmailType}>
              <SelectTrigger className="mt-1" data-testid="select-email-type">
                <SelectValue placeholder="Select email type to test" />
              </SelectTrigger>
              <SelectContent>
                {emailTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex flex-col">
                      <span className="font-medium">{type.label}</span>
                      <span className="text-xs text-gray-500">{type.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Test Recipient</label>
            <div className="mt-1 p-2 bg-gray-50 rounded border">
              <span className="text-sm text-gray-600">{user?.email || 'No email available'}</span>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            Test emails will be sent to your registered email address.
          </div>
          <Button
            onClick={handleSendTestEmail}
            disabled={!selectedEmailType || testEmailMutation.isPending}
            data-testid="button-send-test-email"
          >
            {testEmailMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Send Test Email
              </>
            )}
          </Button>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Email Configuration Status</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>SMTP Configuration</span>
              <Badge variant="secondary">Console Mode</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Email Templates</span>
              <Badge variant="default" className="bg-green-600">
                <Check className="h-3 w-3 mr-1" />
                Active
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Test Environment</span>
              <Badge variant="default" className="bg-green-600">
                <Check className="h-3 w-3 mr-1" />
                Ready
              </Badge>
            </div>
          </div>
          <p className="text-xs text-blue-700 mt-3">
            <strong>Note:</strong> In development mode, emails are logged to the console. 
            Configure SMTP credentials in production for actual email delivery.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Available Email Notifications</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 border rounded-lg">
              <h5 className="font-medium text-sm">Order Notifications</h5>
              <ul className="text-xs text-gray-600 mt-1 space-y-1">
                <li>• Order confirmations</li>
                <li>• Status updates</li>
                <li>• Bulk order confirmations</li>
              </ul>
            </div>
            <div className="p-3 border rounded-lg">
              <h5 className="font-medium text-sm">System Notifications</h5>
              <ul className="text-xs text-gray-600 mt-1 space-y-1">
                <li>• Stock level alerts</li>
                <li>• Welcome messages</li>
                <li>• System updates</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}