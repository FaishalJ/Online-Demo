import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Mail, Bell, ShoppingCart, AlertTriangle, Package } from "lucide-react";

interface EmailPreferences {
  orderConfirmations: boolean;
  orderStatusUpdates: boolean;
  stockAlerts: boolean;
  promotionalEmails: boolean;
  bulkOrderUpdates: boolean;
  systemNotifications: boolean;
}

export function EmailPreferences() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [preferences, setPreferences] = useState<EmailPreferences>({
    orderConfirmations: true,
    orderStatusUpdates: true,
    stockAlerts: false,
    promotionalEmails: false,
    bulkOrderUpdates: true,
    systemNotifications: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    
    // Load user's email preferences
    const loadPreferences = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/user/email-preferences');
        if (response.ok) {
          const data = await response.json();
          setPreferences(data);
        }
      } catch (error) {
        console.error('Error loading email preferences:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPreferences();
  }, [isAuthenticated]);

  const handlePreferenceChange = (key: keyof EmailPreferences, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const savePreferences = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/user/email-preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      });

      if (response.ok) {
        toast({
          title: "Preferences Updated",
          description: "Your email notification preferences have been saved.",
        });
      } else {
        throw new Error('Failed to save preferences');
      }
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast({
        title: "Error",
        description: "Failed to save email preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">Please log in to manage email preferences.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Email Notification Preferences
        </CardTitle>
        <p className="text-sm text-gray-600">
          Choose which email notifications you'd like to receive from HVAC Pro Shop.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Order Notifications */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-blue-600" />
            <h3 className="font-medium">Order Notifications</h3>
          </div>
          
          <div className="space-y-3 pl-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="orderConfirmations">Order Confirmations</Label>
                <p className="text-xs text-gray-500">
                  Receive confirmation emails when you place an order
                </p>
              </div>
              <Switch
                id="orderConfirmations"
                checked={preferences.orderConfirmations}
                onCheckedChange={(checked) => handlePreferenceChange('orderConfirmations', checked)}
                data-testid="switch-order-confirmations"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="orderStatusUpdates">Order Status Updates</Label>
                <p className="text-xs text-gray-500">
                  Get notified when your order status changes (shipped, delivered, etc.)
                </p>
              </div>
              <Switch
                id="orderStatusUpdates"
                checked={preferences.orderStatusUpdates}
                onCheckedChange={(checked) => handlePreferenceChange('orderStatusUpdates', checked)}
                data-testid="switch-order-status"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="bulkOrderUpdates">Bulk Order Updates</Label>
                <p className="text-xs text-gray-500">
                  Receive notifications about bulk order processing and quotes
                </p>
              </div>
              <Switch
                id="bulkOrderUpdates"
                checked={preferences.bulkOrderUpdates}
                onCheckedChange={(checked) => handlePreferenceChange('bulkOrderUpdates', checked)}
                data-testid="switch-bulk-orders"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Admin Notifications */}
        {user?.role === 'admin' && (
          <>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <h3 className="font-medium">Admin Notifications</h3>
              </div>
              
              <div className="space-y-3 pl-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="stockAlerts">Stock Level Alerts</Label>
                    <p className="text-xs text-gray-500">
                      Receive alerts when products fall below reorder levels
                    </p>
                  </div>
                  <Switch
                    id="stockAlerts"
                    checked={preferences.stockAlerts}
                    onCheckedChange={(checked) => handlePreferenceChange('stockAlerts', checked)}
                    data-testid="switch-stock-alerts"
                  />
                </div>
              </div>
            </div>

            <Separator />
          </>
        )}

        {/* System Notifications */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-green-600" />
            <h3 className="font-medium">System Notifications</h3>
          </div>
          
          <div className="space-y-3 pl-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="systemNotifications">System Updates</Label>
                <p className="text-xs text-gray-500">
                  Important system updates and maintenance notifications
                </p>
              </div>
              <Switch
                id="systemNotifications"
                checked={preferences.systemNotifications}
                onCheckedChange={(checked) => handlePreferenceChange('systemNotifications', checked)}
                data-testid="switch-system-notifications"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="promotionalEmails">Promotional Emails</Label>
                <p className="text-xs text-gray-500">
                  Special offers, new products, and promotional content
                </p>
              </div>
              <Switch
                id="promotionalEmails"
                checked={preferences.promotionalEmails}
                onCheckedChange={(checked) => handlePreferenceChange('promotionalEmails', checked)}
                data-testid="switch-promotional"
              />
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex justify-end">
          <Button 
            onClick={savePreferences} 
            disabled={isSaving || isLoading}
            data-testid="button-save-preferences"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-start gap-2">
            <Package className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800">Email Delivery Information</p>
              <p className="text-blue-700 mt-1">
                All emails are sent from HVAC Pro Shop. If you don't receive expected emails, 
                please check your spam folder and add our email address to your contacts.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}