import SimpleAdminLayout from "@/components/SimpleAdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { Copy, RefreshCw, Check, Palette } from "lucide-react";
import { themes, type ThemeName } from "@/lib/themes";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminSettings() {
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
  const [discordWebhookAdminLogin, setDiscordWebhookAdminLogin] = useState("");
  const [discordWebhookChat, setDiscordWebhookChat] = useState("");
  const [discordWebhookOrders, setDiscordWebhookOrders] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [storeName, setStoreName] = useState("");
  const [popupBannerEnabled, setPopupBannerEnabled] = useState(false);
  const [popupBannerTitle, setPopupBannerTitle] = useState("");
  const [popupBannerDescription, setPopupBannerDescription] = useState("");
  const [popupBannerImage, setPopupBannerImage] = useState("");
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [smtpFrom, setSmtpFrom] = useState("");
  const [emailOrderConfirmation, setEmailOrderConfirmation] = useState(true);
  const [emailPaymentConfirmed, setEmailPaymentConfirmed] = useState(true);
  const [emailOrderCompleted, setEmailOrderCompleted] = useState(true);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [discordChatLinkUrl, setDiscordChatLinkUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [autoSyncInterval, setAutoSyncInterval] = useState("3600000"); // default 1 hour in milliseconds

  const settingsQuery = trpc.settings.getAll.useQuery();
  const updateSettingMutation = trpc.settings.update.useMutation();
  const getServerInfoQuery = trpc.settings.getServerInfo.useQuery();
  const checkBalanceQuery = trpc.digiflazz.checkBalance.useQuery(undefined, {
    enabled: false,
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
      setDiscordWebhookAdminLogin(settings.find(s => s.key === 'discord_webhook_admin_login')?.value || '');
      setDiscordWebhookChat(settings.find(s => s.key === 'discord_webhook_chat')?.value || '');
      setDiscordWebhookOrders(settings.find(s => s.key === 'discord_webhook_orders')?.value || '');
      setWhatsappNumber(settings.find(s => s.key === 'whatsapp_number')?.value || '');
      setStoreName(settings.find(s => s.key === 'store_name')?.value || 'Lootsphere ID');
      setPopupBannerEnabled(settings.find(s => s.key === 'popup_banner_enabled')?.value === 'true');
      setPopupBannerTitle(settings.find(s => s.key === 'popup_banner_title')?.value || '');
      setPopupBannerDescription(settings.find(s => s.key === 'popup_banner_description')?.value || '');
      setPopupBannerImage(settings.find(s => s.key === 'popup_banner_image')?.value || '');
      setSmtpHost(settings.find(s => s.key === 'smtp_host')?.value || '');
      setSmtpPort(settings.find(s => s.key === 'smtp_port')?.value || '587');
      setSmtpUser(settings.find(s => s.key === 'smtp_user')?.value || '');
      setSmtpPassword(settings.find(s => s.key === 'smtp_password')?.value || '');
      setSmtpFrom(settings.find(s => s.key === 'smtp_from')?.value || '');
      setEmailOrderConfirmation(settings.find(s => s.key === 'email_order_confirmation')?.value !== 'false');
      setEmailPaymentConfirmed(settings.find(s => s.key === 'email_payment_confirmed')?.value !== 'false');
      setEmailOrderCompleted(settings.find(s => s.key === 'email_order_completed')?.value !== 'false');
      setWebsiteUrl(settings.find(s => s.key === 'website_url')?.value || '');
      setDiscordChatLinkUrl(settings.find(s => s.key === 'discord_chat_link_url')?.value || '');
      setLogoUrl(settings.find(s => s.key === 'logo_url')?.value || '');
      setAutoSyncInterval(settings.find(s => s.key === 'auto_sync_interval')?.value || '3600000');
    }
  }, [settingsQuery.data]);

  useEffect(() => {
    if (getServerInfoQuery.data) {
      setServerIp(getServerInfoQuery.data.ip);
      
      const baseUrl = getServerInfoQuery.data.baseUrl;
      if (!digiflazzCallback) {
        setDigiflazzCallback(`${baseUrl}/api/callback/digiflazz`);
      }
      if (!tokopayCallback) {
        setTokopayCallback(`${baseUrl}/api/callback/tokopay`);
      }
      // Auto-set website URL if not set
      if (!websiteUrl) {
        setWebsiteUrl(baseUrl);
      }
      // Auto-set Discord chat link URL if not set
      if (!discordChatLinkUrl) {
        setDiscordChatLinkUrl(`${baseUrl}/admin/chat`);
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
      } else if (result.error) {
        toast.error(result.error.message || "Failed to check balance");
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

  return (
    <SimpleAdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your store configuration</p>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="theme">Tema</TabsTrigger>
            <TabsTrigger value="secrets">Secret Keys</TabsTrigger>
            <TabsTrigger value="callbacks">Callbacks</TabsTrigger>
            <TabsTrigger value="email">Email (SMTP)</TabsTrigger>
            <TabsTrigger value="server">Server Info</TabsTrigger>
          </TabsList>

          {/* General Tab */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Store Information</CardTitle>
                <CardDescription>Basic store configuration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="store_name">Store Name</Label>
                  <Input
                    id="store_name"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    onBlur={() => handleSaveSetting('store_name', storeName)}
                    placeholder="Lootsphere ID"
                  />
                </div>
                <div>
                  <Label htmlFor="website_url">Website URL</Label>
                  <Input
                    id="website_url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    onBlur={() => handleSaveSetting('website_url', websiteUrl)}
                    placeholder="https://your-website.com"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    URL website Anda (digunakan untuk link di Discord notification)
                  </p>
                </div>
                <div>
                  <Label htmlFor="logo_url">Logo URL</Label>
                  <Input
                    id="logo_url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    onBlur={() => handleSaveSetting('logo_url', logoUrl)}
                    placeholder="https://your-cdn.com/logo.png"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    URL gambar logo untuk homepage (kosongkan untuk menggunakan logo default "L")
                  </p>
                </div>
              </CardContent>
            </Card>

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
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Homepage Popup Banner</CardTitle>
                <CardDescription>Configure promotional popup banner on homepage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="popup_banner_enabled"
                    checked={popupBannerEnabled}
                    onChange={(e) => {
                      setPopupBannerEnabled(e.target.checked);
                      handleSaveSetting('popup_banner_enabled', e.target.checked.toString());
                    }}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="popup_banner_enabled">Enable Popup Banner</Label>
                </div>
                <div>
                  <Label htmlFor="popup_banner_title">Banner Title</Label>
                  <Input
                    id="popup_banner_title"
                    value={popupBannerTitle}
                    onChange={(e) => setPopupBannerTitle(e.target.value)}
                    onBlur={() => handleSaveSetting('popup_banner_title', popupBannerTitle)}
                    placeholder="Special Promo!"
                  />
                </div>
                <div>
                  <Label htmlFor="popup_banner_description">Banner Description</Label>
                  <textarea
                    id="popup_banner_description"
                    value={popupBannerDescription}
                    onChange={(e) => setPopupBannerDescription(e.target.value)}
                    onBlur={() => handleSaveSetting('popup_banner_description', popupBannerDescription)}
                    placeholder="Get 20% off on all game top-ups this weekend!"
                    className="w-full min-h-[100px] px-3 py-2 rounded-md border border-input bg-background"
                  />
                </div>
                <div>
                  <Label htmlFor="popup_banner_image">Banner Image URL</Label>
                  <Input
                    id="popup_banner_image"
                    value={popupBannerImage}
                    onChange={(e) => setPopupBannerImage(e.target.value)}
                    onBlur={() => handleSaveSetting('popup_banner_image', popupBannerImage)}
                    placeholder="https://example.com/banner.jpg"
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Optional: Add image URL for visual banner
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>Note: Popup will show once per user. Clear browser localStorage to test again.</p>
                </div>
              </CardContent>
            </Card>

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
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Markup percentage will be applied to all products synced from Digiflazz
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Auto-Sync Configuration</CardTitle>
                <CardDescription>Configure automatic product synchronization interval</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="auto_sync_interval">Auto-Sync Interval</Label>
                  <select
                    id="auto_sync_interval"
                    value={autoSyncInterval}
                    onChange={(e) => {
                      setAutoSyncInterval(e.target.value);
                      handleSaveSetting('auto_sync_interval', e.target.value);
                    }}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="3600000">1 Jam</option>
                    <option value="10800000">3 Jam</option>
                    <option value="21600000">6 Jam</option>
                    <option value="43200000">12 Jam</option>
                    <option value="86400000">24 Jam (1 Hari)</option>
                    <option value="259200000">3 Hari</option>
                    <option value="604800000">7 Hari (1 Minggu)</option>
                    <option value="2592000000">30 Hari (1 Bulan)</option>
                  </select>
                  <p className="text-sm text-muted-foreground mt-2">
                    Produk akan otomatis disinkronkan dari Digiflazz sesuai interval yang dipilih
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Theme Tab */}
          <TabsContent value="theme" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.values(themes).map((theme) => {
                const { data: currentThemeSetting } = trpc.settings.getByKey.useQuery({ key: 'theme' });
                const currentTheme = (currentThemeSetting?.value as ThemeName) || 'modern';
                const isSelected = currentTheme === theme.name;
                const isDark = true;
                const colors = theme.colors[isDark ? 'dark' : 'light'];
                const { toast: showToast } = useToast();
                const utils = trpc.useUtils();
                
                const updateThemeMutation = trpc.settings.upsert.useMutation({
                  onSuccess: () => {
                    utils.settings.getByKey.invalidate({ key: 'theme' });
                    showToast({
                      title: "Tema berhasil diubah",
                      description: "Tema website telah diperbarui untuk semua pengguna.",
                    });
                    window.location.reload();
                  },
                  onError: (error) => {
                    showToast({
                      title: "Gagal mengubah tema",
                      description: error.message,
                      variant: "destructive",
                    });
                  },
                });

                const handleThemeChange = (themeName: ThemeName) => {
                  updateThemeMutation.mutate({
                    key: 'theme',
                    value: themeName,
                    description: 'Website theme configuration',
                  });
                };

                return (
                  <Card 
                    key={theme.name}
                    className={`relative overflow-hidden transition-all cursor-pointer hover:shadow-lg ${
                      isSelected ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleThemeChange(theme.name)}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3 z-10 bg-primary text-primary-foreground rounded-full p-1">
                        <Check className="h-4 w-4" />
                      </div>
                    )}

                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Palette className="h-5 w-5" />
                        {theme.displayName}
                      </CardTitle>
                      <CardDescription>{theme.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Palet Warna:</p>
                        <div className="grid grid-cols-5 gap-2">
                          <div 
                            className="h-10 rounded border"
                            style={{ background: colors.background }}
                            title="Background"
                          />
                          <div 
                            className="h-10 rounded border"
                            style={{ background: colors.primary }}
                            title="Primary"
                          />
                          <div 
                            className="h-10 rounded border"
                            style={{ background: colors.secondary }}
                            title="Secondary"
                          />
                          <div 
                            className="h-10 rounded border"
                            style={{ background: colors.accent }}
                            title="Accent"
                          />
                          <div 
                            className="h-10 rounded border"
                            style={{ background: colors.muted }}
                            title="Muted"
                          />
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">Tipografi:</p>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">
                            Heading: {theme.fontFamily.heading.split(',')[0].replace(/'/g, '')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Body: {theme.fontFamily.body.split(',')[0].replace(/'/g, '')}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">Gaya Tombol:</p>
                        <div 
                          className="inline-block px-4 py-2 text-sm rounded border"
                          style={{
                            borderRadius: theme.buttonStyle.radius,
                            padding: theme.buttonStyle.padding,
                            fontWeight: theme.buttonStyle.fontWeight,
                            textTransform: theme.buttonStyle.transform as any,
                            background: colors.primary,
                            color: colors.primaryForeground,
                          }}
                        >
                          Contoh Tombol
                        </div>
                      </div>

                      <Button
                        className="w-full"
                        variant={isSelected ? "default" : "outline"}
                        disabled={updateThemeMutation.isPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleThemeChange(theme.name);
                        }}
                      >
                        {isSelected ? "Tema Aktif" : "Pilih Tema"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Informasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>• Tema yang dipilih akan diterapkan untuk semua pengguna website</p>
                <p>• Perubahan tema akan langsung terlihat setelah halaman dimuat ulang</p>
                <p>• Setiap tema memiliki typography, warna, dan gaya button yang unik</p>
                <p>• Tema juga mempengaruhi spacing, shadow, dan border radius di seluruh website</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Secret Keys Tab */}
          <TabsContent value="secrets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Digiflazz API Credentials</CardTitle>
                <CardDescription>Configure Digiflazz API for product sync and transactions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="digiflazz_username">Username</Label>
                  <Input
                    id="digiflazz_username"
                    value={digiflazzUsername}
                    onChange={(e) => setDigiflazzUsername(e.target.value)}
                    onBlur={() => handleSaveSetting('digiflazz_username', digiflazzUsername)}
                    placeholder="Your Digiflazz username"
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
                    placeholder="Your Digiflazz production API key"
                    className="font-mono text-sm"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tokopay API Credentials</CardTitle>
                <CardDescription>Configure Tokopay payment gateway</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="tokopay_merchant_id">Merchant ID</Label>
                  <Input
                    id="tokopay_merchant_id"
                    value={tokopayMerchantId}
                    onChange={(e) => setTokopayMerchantId(e.target.value)}
                    onBlur={() => handleSaveSetting('tokopay_merchant_id', tokopayMerchantId)}
                    placeholder="Your Tokopay merchant ID"
                    className="font-mono text-sm"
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
                    placeholder="Your Tokopay secret key"
                    className="font-mono text-sm"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Discord Webhooks</CardTitle>
                <CardDescription>Configure separate Discord webhooks for different notification types</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="discord_webhook_admin_login">Admin Login Webhook URL</Label>
                  <Input
                    id="discord_webhook_admin_login"
                    value={discordWebhookAdminLogin}
                    onChange={(e) => setDiscordWebhookAdminLogin(e.target.value)}
                    onBlur={() => handleSaveSetting('discord_webhook_admin_login', discordWebhookAdminLogin)}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Notifications for admin login attempts with IP, location, device details
                  </p>
                </div>
                <div>
                  <Label htmlFor="discord_webhook_chat">Live Chat Webhook URL</Label>
                  <Input
                    id="discord_webhook_chat"
                    value={discordWebhookChat}
                    onChange={(e) => setDiscordWebhookChat(e.target.value)}
                    onBlur={() => handleSaveSetting('discord_webhook_chat', discordWebhookChat)}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Notifications for new customer chat sessions
                  </p>
                </div>
                <div>
                  <Label htmlFor="discord_webhook_orders">Orders Webhook URL</Label>
                  <Input
                    id="discord_webhook_orders"
                    value={discordWebhookOrders}
                    onChange={(e) => setDiscordWebhookOrders(e.target.value)}
                    onBlur={() => handleSaveSetting('discord_webhook_orders', discordWebhookOrders)}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Notifications for new orders, payments, and order status updates
                  </p>
                </div>
                <div>
                  <Label htmlFor="discord_webhook_url">Legacy Webhook URL (Fallback)</Label>
                  <Input
                    id="discord_webhook_url"
                    value={discordWebhookUrl}
                    onChange={(e) => setDiscordWebhookUrl(e.target.value)}
                    onBlur={() => handleSaveSetting('discord_webhook_url', discordWebhookUrl)}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Used as fallback if specific webhooks are not configured
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    💡 Get webhook URLs from Discord Server Settings → Integrations → Webhooks
                  </p>
                </div>
                <div>
                  <Label htmlFor="discord_chat_link_url">Chat Link URL (for Discord notification)</Label>
                  <Input
                    id="discord_chat_link_url"
                    value={discordChatLinkUrl}
                    onChange={(e) => setDiscordChatLinkUrl(e.target.value)}
                    onBlur={() => handleSaveSetting('discord_chat_link_url', discordChatLinkUrl)}
                    placeholder="https://your-website.com/admin/chat"
                    className="font-mono text-sm"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    URL yang akan digunakan untuk link "Click here to respond" di Discord chat notification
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
          </TabsContent>

          {/* Callbacks Tab */}
          <TabsContent value="callbacks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Webhook Callback URLs</CardTitle>
                <CardDescription>Configure callback URLs for payment and transaction notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="digiflazz_callback">Digiflazz Callback URL</Label>
                  <div className="flex gap-2">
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
                      onClick={() => copyToClipboard(digiflazzCallback, "Digiflazz callback URL")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Set this URL in your Digiflazz dashboard to receive transaction callbacks
                  </p>
                </div>

                <div>
                  <Label htmlFor="tokopay_callback">Tokopay Callback URL</Label>
                  <div className="flex gap-2">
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
                      onClick={() => copyToClipboard(tokopayCallback, "Tokopay callback URL")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Set this URL in your Tokopay dashboard to receive payment notifications
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email (SMTP) Tab */}
          <TabsContent value="email" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>SMTP Configuration</CardTitle>
                <CardDescription>Configure email server settings for order notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="smtp_host">SMTP Host</Label>
                  <Input
                    id="smtp_host"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Your email provider's SMTP server address
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp_port">SMTP Port</Label>
                  <Input
                    id="smtp_port"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    placeholder="587"
                    type="number"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Usually 587 (TLS) or 465 (SSL)
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp_user">SMTP Username</Label>
                  <Input
                    id="smtp_user"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    placeholder="your-email@gmail.com"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Your email address or SMTP username
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp_password">SMTP Password</Label>
                  <Input
                    id="smtp_password"
                    type="password"
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Your email password or app-specific password
                  </p>
                </div>

                <div>
                  <Label htmlFor="smtp_from">From Email (Optional)</Label>
                  <Input
                    id="smtp_from"
                    value={smtpFrom}
                    onChange={(e) => setSmtpFrom(e.target.value)}
                    placeholder="noreply@lootsphere.id"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Email address shown as sender (defaults to SMTP username)
                  </p>
                </div>

                <Button onClick={async () => {
                  await handleSaveSetting('smtp_host', smtpHost);
                  await handleSaveSetting('smtp_port', smtpPort);
                  await handleSaveSetting('smtp_user', smtpUser);
                  await handleSaveSetting('smtp_password', smtpPassword);
                  await handleSaveSetting('smtp_from', smtpFrom);
                }}>
                  Save SMTP Configuration
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Email Notifications</CardTitle>
                <CardDescription>Enable or disable specific email notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email_order_confirmation">Order Confirmation</Label>
                    <p className="text-sm text-muted-foreground">Sent when order is created</p>
                  </div>
                  <Switch
                    id="email_order_confirmation"
                    checked={emailOrderConfirmation}
                    onCheckedChange={async (checked) => {
                      setEmailOrderConfirmation(checked);
                      await handleSaveSetting('email_order_confirmation', checked.toString());
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email_payment_confirmed">Payment Confirmed</Label>
                    <p className="text-sm text-muted-foreground">Sent when payment is received</p>
                  </div>
                  <Switch
                    id="email_payment_confirmed"
                    checked={emailPaymentConfirmed}
                    onCheckedChange={async (checked) => {
                      setEmailPaymentConfirmed(checked);
                      await handleSaveSetting('email_payment_confirmed', checked.toString());
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email_order_completed">Order Completed</Label>
                    <p className="text-sm text-muted-foreground">Sent with voucher code/serial number</p>
                  </div>
                  <Switch
                    id="email_order_completed"
                    checked={emailOrderCompleted}
                    onCheckedChange={async (checked) => {
                      setEmailOrderCompleted(checked);
                      await handleSaveSetting('email_order_completed', checked.toString());
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Server Info Tab */}
          <TabsContent value="server" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Server Information</CardTitle>
                <CardDescription>Server details for API configuration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Server IP Address</Label>
                  <div className="flex gap-2">
                    <Input
                      value={serverIp}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(serverIp, "Server IP")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Add this IP to Digiflazz and Tokopay whitelist for API access
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Digiflazz Balance</CardTitle>
                <CardDescription>Check your current Digiflazz account balance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Button
                    onClick={handleCheckBalance}
                    disabled={loadingBalance}
                    variant="outline"
                  >
                    {loadingBalance ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Checking...
                      </>
                    ) : (
                      'Check Balance'
                    )}
                  </Button>
                  {digiflazzBalance !== null && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Current Balance: Rp {digiflazzBalance.toLocaleString('id-ID')}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SimpleAdminLayout>
  );
}
