import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Clock, 
  HelpCircle, 
  FileText, 
  Download,
  AlertCircle,
  CheckCircle,
  Wrench,
  Package,
  CreditCard,
  Truck,
  UserCheck,
  ExternalLink
} from "lucide-react";

export default function Support() {
  const { user, isAuthenticated } = useAuth();
  const [ticketForm, setTicketForm] = useState({
    subject: "",
    category: "",
    priority: "medium",
    description: ""
  });

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement ticket submission
    console.log("Support ticket submitted:", ticketForm);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="support-title">
            Support Center
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get help with your HVAC equipment orders, technical questions, and account management. 
            Our expert team is here to support your business needs.
          </p>
        </div>

        <Tabs defaultValue="contact" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="contact" data-testid="tab-contact">Contact Us</TabsTrigger>
            <TabsTrigger value="faq" data-testid="tab-faq">FAQ</TabsTrigger>
            <TabsTrigger value="resources" data-testid="tab-resources">Resources</TabsTrigger>
            <TabsTrigger value="status" data-testid="tab-status">System Status</TabsTrigger>
          </TabsList>

          {/* Contact Us Tab */}
          <TabsContent value="contact">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Contact Methods */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Phone className="h-5 w-5" />
                      Phone Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="font-semibold">Sales & General Support</p>
                        <p className="text-blue-600">1-800-HVAC-PRO (1-800-482-2776)</p>
                        <p className="text-sm text-gray-500">Monday - Friday, 8:00 AM - 6:00 PM EST</p>
                      </div>
                      <div>
                        <p className="font-semibold">Technical Support</p>
                        <p className="text-blue-600">1-800-TECH-HVAC (1-800-832-4482)</p>
                        <p className="text-sm text-gray-500">Monday - Friday, 7:00 AM - 7:00 PM EST</p>
                      </div>
                      <div>
                        <p className="font-semibold">Emergency Support</p>
                        <p className="text-red-600">1-800-EMRG-HVAC (1-800-367-4482)</p>
                        <p className="text-sm text-gray-500">24/7 for critical system failures</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Email Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="font-semibold">General Inquiries</p>
                        <p className="text-blue-600">support@hvacproshop.com</p>
                        <p className="text-sm text-gray-500">Response within 4 hours</p>
                      </div>
                      <div>
                        <p className="font-semibold">Technical Questions</p>
                        <p className="text-blue-600">technical@hvacproshop.com</p>
                        <p className="text-sm text-gray-500">Response within 2 hours</p>
                      </div>
                      <div>
                        <p className="font-semibold">Billing & Orders</p>
                        <p className="text-blue-600">billing@hvacproshop.com</p>
                        <p className="text-sm text-gray-500">Response within 1 hour</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Live Chat
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      Get instant help from our support team via live chat.
                    </p>
                    <Button className="w-full" data-testid="button-start-chat">
                      Start Live Chat
                    </Button>
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      Available Monday - Friday, 8:00 AM - 8:00 PM EST
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Support Ticket Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Submit a Support Ticket</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTicketSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="ticket-subject">Subject</Label>
                      <Input
                        id="ticket-subject"
                        value={ticketForm.subject}
                        onChange={(e) => setTicketForm({...ticketForm, subject: e.target.value})}
                        placeholder="Brief description of your issue"
                        data-testid="input-ticket-subject"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ticket-category">Category</Label>
                      <Select 
                        value={ticketForm.category} 
                        onValueChange={(value) => setTicketForm({...ticketForm, category: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="technical">Technical Support</SelectItem>
                          <SelectItem value="billing">Billing & Payments</SelectItem>
                          <SelectItem value="orders">Orders & Shipping</SelectItem>
                          <SelectItem value="returns">Returns & Exchanges</SelectItem>
                          <SelectItem value="account">Account Management</SelectItem>
                          <SelectItem value="product">Product Information</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ticket-priority">Priority</Label>
                      <Select 
                        value={ticketForm.priority} 
                        onValueChange={(value) => setTicketForm({...ticketForm, priority: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low - General question</SelectItem>
                          <SelectItem value="medium">Medium - Non-urgent issue</SelectItem>
                          <SelectItem value="high">High - Urgent business issue</SelectItem>
                          <SelectItem value="critical">Critical - System down</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ticket-description">Description</Label>
                      <Textarea
                        id="ticket-description"
                        value={ticketForm.description}
                        onChange={(e) => setTicketForm({...ticketForm, description: e.target.value})}
                        placeholder="Please provide detailed information about your issue..."
                        className="min-h-[120px]"
                        data-testid="textarea-ticket-description"
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full" data-testid="button-submit-ticket">
                      Submit Support Ticket
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* FAQ Tab */}
          <TabsContent value="faq">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Frequently Asked Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="ordering">
                    <AccordionTrigger className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Ordering & Products
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">How do I place an order?</h4>
                        <p className="text-gray-600">Browse our product catalog, add items to your cart, and proceed to checkout. You'll need to create an account or sign in to complete your purchase.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">What payment methods do you accept?</h4>
                        <p className="text-gray-600">We accept all major credit cards, PayPal, bank transfers, and offer net payment terms for qualified business customers.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Can I get bulk pricing?</h4>
                        <p className="text-gray-600">Yes! We offer competitive bulk pricing for contractors and large orders. Contact our sales team for custom quotes on quantities over 10 units.</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="shipping">
                    <AccordionTrigger className="flex items-center gap-2">
                      <Truck className="h-4 w-4" />
                      Shipping & Delivery
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">What are your shipping options?</h4>
                        <p className="text-gray-600">We offer standard ground shipping (3-5 business days), expedited shipping (1-2 business days), and same-day delivery in select metropolitan areas.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Do you offer free shipping?</h4>
                        <p className="text-gray-600">Yes! Free standard shipping on orders over $500. Express shipping discounts available for orders over $1,000.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Can I track my order?</h4>
                        <p className="text-gray-600">Absolutely. You'll receive tracking information via email once your order ships. You can also track orders in your account dashboard.</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="technical">
                    <AccordionTrigger className="flex items-center gap-2">
                      <Wrench className="h-4 w-4" />
                      Technical Support
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Do you provide installation support?</h4>
                        <p className="text-gray-600">We provide technical guidance and installation manuals. For complex installations, we can connect you with certified contractors in your area.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">What warranty do you offer?</h4>
                        <p className="text-gray-600">All products come with manufacturer warranties. We also offer extended warranty options and service contracts for commercial installations.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Can you help with system sizing?</h4>
                        <p className="text-gray-600">Yes! Our technical team can help you calculate proper system sizing based on your building specifications and local climate conditions.</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="account">
                    <AccordionTrigger className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      Account & Billing
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">How do I create a business account?</h4>
                        <p className="text-gray-600">Click "Sign Up" and select "Business Account." You'll need to provide business verification documents to access wholesale pricing and net terms.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Can I get net payment terms?</h4>
                        <p className="text-gray-600">Qualified businesses can apply for net 30, 45, or 60-day payment terms after account approval and credit check.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">How do I update my account information?</h4>
                        <p className="text-gray-600">Log into your account and visit the "Profile" section to update contact information, billing addresses, and payment methods.</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Documentation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" data-testid="link-installation-guides">
                    <Download className="h-4 w-4 mr-2" />
                    Installation Guides
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-product-manuals">
                    <Download className="h-4 w-4 mr-2" />
                    Product Manuals
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-technical-specs">
                    <Download className="h-4 w-4 mr-2" />
                    Technical Specifications
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-warranty-info">
                    <Download className="h-4 w-4 mr-2" />
                    Warranty Information
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5" />
                    Tools & Calculators
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" data-testid="link-sizing-calculator">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    System Sizing Calculator
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-energy-calculator">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Energy Savings Calculator
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-load-calculator">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Load Calculation Tool
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-duct-calculator">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Duct Sizing Tool
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5" />
                    Training & Certification
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" data-testid="link-training-videos">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Training Videos
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-webinars">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Live Webinars
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-certification">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Certification Programs
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="link-best-practices">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Best Practices Guide
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* System Status Tab */}
          <TabsContent value="status">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  System Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Overall Status */}
                  <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                      <div>
                        <h3 className="font-semibold text-green-800">All Systems Operational</h3>
                        <p className="text-sm text-green-600">Last updated: {new Date().toLocaleString()}</p>
                      </div>
                    </div>
                    <Badge variant="default" className="bg-green-600">
                      Operational
                    </Badge>
                  </div>

                  {/* Service Status */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Service Status</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span>Website & API</span>
                        </div>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span>Order Processing</span>
                        </div>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span>Payment Processing</span>
                        </div>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span>Email Notifications</span>
                        </div>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span>Live Chat</span>
                        </div>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span>Mobile App</span>
                        </div>
                        <Badge variant="default" className="bg-green-600">Operational</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Maintenance */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Scheduled Maintenance</h3>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-blue-800">System Updates</h4>
                          <p className="text-sm text-blue-600 mb-2">
                            Scheduled for Sunday, March 15, 2025 from 2:00 AM - 4:00 AM EST
                          </p>
                          <p className="text-sm text-blue-700">
                            Brief downtime expected (5-10 minutes) for performance improvements and security updates.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}