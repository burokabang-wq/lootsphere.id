import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Copy, RefreshCw, Server, Wallet } from "lucide-react";

export default function AdminSettings() {
  const { user, loading } = useAuth();
  const [digiflazzUsername, setDigiflazzUsername] = useState("");
  const [digiflazzApiKey, setDigiflazzApiKey] = useState("");
  const [tokopayMerchantId, setTokopayMerchantId] = useState("");
  const [tokopaySecretKey, setTokopaySecretKey] = useState("");
  const [markupPercentage, setMarkupPercentage] = useState("");
  const [digiflazzCallback, setDigiflazzCallback] = useState("");
  const [tokopayCallback, setTokopayCallback] = useState("");
  const [serverIp, setServerIp] = useState("Loading...");
  const [digiflazzBalance, setDigiflazzBalance] = useState<number | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");

  const settingsQuery = trpc.settings.getAll.useQuery();
  const updateSettingMutation = trpc.settings.update.useMutation();
  const getServerInfoQuery = trpc.settings.getServerInfo.useQuery();
  const checkBalanceQuery = trpc.digiflazz.checkBalance.useQuery(undefined, {
    enabled: false, // Don't auto-fetch
  });
  const testDiscordWebhookMutation = trpc.settings.testDiscordWebhook.useMutation();

  useEffect(() => {
    if (settingsQuery.data) {
      const settings = settingsQuery.data;
      setDigiflazzUsername(settings.find(s => s.key === 'digiflazz_username')?.value || '');
      setDigiflazzApiKey(settings.find(s => s.key === 'digiflazz_api_key')?.value || '');
      setTokopayMerchantId(settings.find(s => s.key === 'tokopay_merchant_id')?.value || '');
      setTokopaySecretKey(settings.find(s => s.key === 'tokopay_secret_key')?.value || '');
      setMarkupPercentage(settings.find(s => s.key === 'markup_percentage')?.value || '0');
      setDigiflazzCallback(settings.find(s => s.key === 'digiflazz_callback_url')?.value || '');
      setTokopayCallback(settings.find(s => s.key === 'tokopay_callback_url')?.value || '');
      setDiscordWebhookUrl(settings.find(s => s.key === 'discord_webhook_url')?.value || '');
      setWhatsappNumber(settings.find(s => s.key === 'whatsapp_number')?.value || '');
    }
  }, [settingsQuery.data]);

  useEffect(() => {
    if (getServerInfoQuery.data) {
      setServerIp(getServerInfoQuery.data.ip);
      
      // Auto-generate callback URLs if not set
      const baseUrl = getServerInfoQuery.data.baseUrl;
      if (!digiflazzCallback) {
        setDigiflazzCallback(`${baseUrl}/api/callback/digiflazz`);
      }
      if (!tokopayCallback) {
        setTokopayCallback(`${baseUrl}/api/callback/tokopay`);
      }
    }
  }, [getServerInfoQuery.data]);

  const handleSaveSetting = async (key: string, value: string) => {
    try {
      await updateSettingMutation.mutateAsync({ key, value });
      toast.success("Setting saved successfully");
      settingsQuery.refetch();
    } catch (error) {
      toast.error("Failed to save setting");
    }
  };

  const handleCheckBalance = async () => {
    setLoadingBalance(true);
    try {
      const result = await checkBalanceQuery.refetch();
      if (result.data) {
        setDigiflazzBalance(result.data.balance);
        toast.success(`Balance: ${result.data.formatted}`);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to check balance");
    } finally {
      setLoadingBalance(false);
    }
  };

  const handleTestDiscordWebhook = async () => {
    setLoadingBalance(true);
    try {
      await testDiscordWebhookMutation.mutateAsync();
      toast.success('Test notification sent successfully! Check your Discord channel.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send test notification');
    } finally {
      setLoadingBalance(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  if (loading) return null;
  if (!user || user.role !== 'admin') {
    window.location.href = '/';
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Configure store settings and integrations</p>
        </div>

        {/* Server Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Server Information
            </CardTitle>
            <CardDescription>Server IP address for API whitelist configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Server IP Address</Label>
              <div className="flex gap-2 mt-2">
                <Input 
                  value={serverIp} 
                  readOnly 
                  className="font-mono"
                />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(serverIp, "IP Address")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Use this IP address to whitelist in Digiflazz and Tokopay dashboard
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Digiflazz Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Digiflazz Configuration
            </CardTitle>
            <CardDescription>Configure Digiflazz API credentials and webhook</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="digiflazz_username">Username</Label>
              <Input
                id="digiflazz_username"
                value={digiflazzUsername}
                onChange={(e) => setDigiflazzUsername(e.target.value)}
                onBlur={() => handleSaveSetting('digiflazz_username', digiflazzUsername)}
                placeholder="Enter Digiflazz username"
              />
            </div>

            <div>
              <Label htmlFor="digiflazz_api_key">API Key (Production)</Label>
              <Input
                id="digiflazz_api_key"
                type="password"
                value={digiflazzApiKey}
                onChange={(e) => setDigiflazzApiKey(e.target.value)}
                onBlur={() => handleSaveSetting('digiflazz_api_key', digiflazzApiKey)}
                placeholder="Enter production API key"
              />
            </div>

            <div>
              <Label htmlFor="digiflazz_callback">Callback URL</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="digiflazz_callback"
                  value={digiflazzCallback}
                  onChange={(e) => setDigiflazzCallback(e.target.value)}
                  onBlur={() => handleSaveSetting('digiflazz_callback_url', digiflazzCallback)}
                  placeholder="https://yourdomain.com/api/callback/digiflazz"
                  className="font-mono text-sm"
                />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(digiflazzCallback, "Callback URL")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Set this URL in your Digiflazz dashboard for transaction callbacks
              </p>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t">
              <Button 
                onClick={handleCheckBalance}
                disabled={loadingBalance || !digiflazzUsername || !digiflazzApiKey}
                className="gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${loadingBalance ? 'animate-spin' : ''}`} />
                Check Balance
              </Button>
              {digiflazzBalance !== null && (
                <div className="text-lg font-semibold text-green-600">
                  Rp {digiflazzBalance.toLocaleString('id-ID')}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tokopay Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Tokopay Configuration</CardTitle>
            <CardDescription>Configure Tokopay payment gateway credentials and webhook</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="tokopay_merchant_id">Merchant ID</Label>
              <Input
                id="tokopay_merchant_id"
                value={tokopayMerchantId}
                onChange={(e) => setTokopayMerchantId(e.target.value)}
                onBlur={() => handleSaveSetting('tokopay_merchant_id', tokopayMerchantId)}
                placeholder="Enter Tokopay merchant ID"
              />
            </div>

            <div>
              <Label htmlFor="tokopay_secret_key">Secret Key</Label>
              <Input
                id="tokopay_secret_key"
                type="password"
                value={tokopaySecretKey}
                onChange={(e) => setTokopaySecretKey(e.target.value)}
                onBlur={() => handleSaveSetting('tokopay_secret_key', tokopaySecretKey)}
                placeholder="Enter secret key"
              />
            </div>

            <div>
              <Label htmlFor="tokopay_callback">Callback URL</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="tokopay_callback"
                  value={tokopayCallback}
                  onChange={(e) => setTokopayCallback(e.target.value)}
                  onBlur={() => handleSaveSetting('tokopay_callback_url', tokopayCallback)}
                  placeholder="https://yourdomain.com/api/callback/tokopay"
                  className="font-mono text-sm"
                />
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => copyToClipboard(tokopayCallback, "Callback URL")}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Set this URL in your Tokopay dashboard for payment notifications
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Discord Webhook Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Discord Webhook</CardTitle>
            <CardDescription>Configure Discord webhook for sales notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="discord_webhook_url">Webhook URL</Label>
              <Input
                id="discord_webhook_url"
                value={discordWebhookUrl}
                onChange={(e) => setDiscordWebhookUrl(e.target.value)}
                onBlur={() => handleSaveSetting('discord_webhook_url', discordWebhookUrl)}
                placeholder="https://discord.com/api/webhooks/..."
                className="font-mono text-sm"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Get webhook URL from Discord Server Settings → Integrations → Webhooks
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Notifications will be sent for: New Orders, Payment Confirmed, Order Completed
              </p>
            </div>
            <div>
              <Button
                onClick={handleTestDiscordWebhook}
                disabled={!discordWebhookUrl || loadingBalance}
                variant="outline"
              >
                {loadingBalance ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Test Notification'
                )}
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Click to send a test notification to verify your webhook is working
              </p>
            </div>
          </CardContent>
        </Card>

        {/* WhatsApp Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>WhatsApp Customer Support</CardTitle>
            <CardDescription>Configure WhatsApp for customer support</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="whatsapp_number">WhatsApp Number</Label>
              <Input
                id="whatsapp_number"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                onBlur={() => handleSaveSetting('whatsapp_number', whatsappNumber)}
                placeholder="628123456789 (without + or spaces)"
                className="font-mono text-sm"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Enter WhatsApp number in international format without + sign
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Example: 628123456789 for Indonesian number +62 812-3456-789
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                A floating WhatsApp button will appear on homepage for customers to contact you
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Pricing Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing Configuration</CardTitle>
            <CardDescription>Configure product pricing and markup</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="markup_percentage">Markup Percentage (%)</Label>
              <Input
                id="markup_percentage"
                type="number"
                value={markupPercentage}
                onChange={(e) => setMarkupPercentage(e.target.value)}
                onBlur={() => handleSaveSetting('markup_percentage', markupPercentage)}
                placeholder="0"
                min="0"
                max="100"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Markup percentage applied to Digiflazz base price (e.g., 10 for 10%)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
