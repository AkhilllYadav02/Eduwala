"use client";
import { useState, useEffect } from "react";
import integrationsService from "@/services/integrations.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Toaster, toast } from "sonner";

export default function IntegrationsPage() {
  const [settings, setSettings] = useState({
    razorpay_id: "",
    razorpay_secret: "",
    email_host: "",
    email_port: "",
    email_user: "",
    email_pass: "",
    openrouter_api_key: "",
  });

  useEffect(() => {
    const fetchIntegrations = async () => {
      try {
        const data = await integrationsService.getIntegrations();
        setSettings(data);
      } catch (error) {
        toast.error("Error fetching settings", {
          description: "Could not load integration settings.",
        });
      }
    };
    fetchIntegrations();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await integrationsService.updateIntegrations(settings);
      toast.success("Settings Updated", {
        description: "Integration settings have been saved successfully.",
      });
    } catch (error) {
      toast.error("Error updating settings", {
        description: "Could not save integration settings.",
      });
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Integration Management</h1>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Razorpay</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="razorpay_id">Key ID</Label>
                  <Input
                    id="razorpay_id"
                    name="razorpay_id"
                    value={settings.razorpay_id}
                    onChange={handleChange}
                    placeholder="rzp_live_..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="razorpay_secret">Key Secret</Label>
                  <Input
                    id="razorpay_secret"
                    name="razorpay_secret"
                    type="password"
                    value={settings.razorpay_secret}
                    onChange={handleChange}
                    placeholder="****************"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Email (SMTP)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email_host">Host</Label>
                  <Input
                    id="email_host"
                    name="email_host"
                    value={settings.email_host}
                    onChange={handleChange}
                    placeholder="smtp.example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email_port">Port</Label>
                  <Input
                    id="email_port"
                    name="email_port"
                    value={settings.email_port}
                    onChange={handleChange}
                    placeholder="587"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email_user">Username</Label>
                  <Input
                    id="email_user"
                    name="email_user"
                    value={settings.email_user}
                    onChange={handleChange}
                    placeholder="user@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email_pass">Password</Label>
                  <Input
                    id="email_pass"
                    name="email_pass"
                    type="password"
                    value={settings.email_pass}
                    onChange={handleChange}
                    placeholder="****************"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>OpenRouter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="openrouter_api_key">API Key</Label>
                  <Input
                    id="openrouter_api_key"
                    name="openrouter_api_key"
                    type="password"
                    value={settings.openrouter_api_key}
                    onChange={handleChange}
                    placeholder="****************"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 flex justify-end">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </div>
    </>
  );
}