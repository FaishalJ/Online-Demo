import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TestAuth() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form data:", formData);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Test Registration Form</CardTitle>
          <CardDescription>Simple form to test input functionality</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="firstName">First Name</label>
              <Input
                id="firstName"
                name="firstName"
                type="text"
                placeholder="John"
                value={formData.firstName}
                onChange={handleInputChange}
                data-testid="test-firstname"
              />
            </div>
            
            <div>
              <label htmlFor="lastName">Last Name</label>
              <Input
                id="lastName"
                name="lastName"
                type="text"
                placeholder="Doe"
                value={formData.lastName}
                onChange={handleInputChange}
                data-testid="test-lastname"
              />
            </div>
            
            <div>
              <label htmlFor="email">Email Address</label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={handleInputChange}
                data-testid="test-email"
              />
              <p className="text-sm text-gray-600 mt-1">Current value: "{formData.email}"</p>
            </div>
            
            <div>
              <label htmlFor="password">Password</label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                data-testid="test-password"
              />
            </div>
            
            <Button type="submit" className="w-full">
              Test Submit
            </Button>
            
            <div className="text-sm text-gray-600">
              <p>Debug info:</p>
              <pre>{JSON.stringify(formData, null, 2)}</pre>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}