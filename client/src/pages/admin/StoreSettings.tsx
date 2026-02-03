import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { ImageUpload } from '@/components/ImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function StoreSettings() {
  const { toast } = useToast();
  const utils = trpc.useUtils();

  // Fetch current settings
  const { data: settings, isLoading } = trpc.settings.getAll.useQuery();
  
  // Upload mutations
  const uploadLogoMutation = trpc.settings.update.useMutation({ // trpc.upload.uploadStoreLogo.useMutation({
    onSuccess: (data: any) => {
      toast({
        title: 'Success',
        description: data.message,
      });
      // Update store_logo setting
      updateSettingMutation.mutate({
        key: 'store_logo',
        value: data.url,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Upload Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateSettingMutation = trpc.settings.update.useMutation({
    onSuccess: () => {
      utils.settings.getAll.invalidate();
    },
  });

  // Form state
  const [formData, setFormData] = useState({
    store_name: '',
    store_description: '',
    store_email: '',
    store_phone: '',
    store_address: '',
    store_whatsapp: '',
  });

  // Load settings into form when data is available
  useState(() => {
    if (settings) {
      const settingsMap = settings.reduce((acc: Record<string, string>, s: any) => {
        acc[s.key] = s.value;
        return acc;
      }, {} as Record<string, string>);

      setFormData({
        store_name: settingsMap.store_name || '',
        store_description: settingsMap.store_description || '',
        store_email: settingsMap.store_email || '',
        store_phone: settingsMap.store_phone || '',
        store_address: settingsMap.store_address || '',
        store_whatsapp: settingsMap.store_whatsapp || '',
      });
    }
  });

  const handleLogoUpload = async (imageData: string) => {
    // TODO: Implement upload after types are regenerated
    console.log('Upload logo:', imageData.substring(0, 50));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Update all settings
    Object.entries(formData).forEach(([key, value]) => {
      updateSettingMutation.mutate({ key, value });
    });

    toast({
      title: 'Settings Saved',
      description: 'Store settings have been updated successfully',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentLogo = settings?.find(s => s.key === 'store_logo')?.value || undefined;

  return (
    <div className="container max-w-4xl py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Store Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your store information and branding
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store Logo */}
        <Card>
          <CardHeader>
            <CardTitle>Store Logo</CardTitle>
            <CardDescription>
              Upload your store logo. This will be displayed in the header and other prominent locations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImageUpload
              label="Store Logo"
              currentImage={currentLogo}
              onUpload={handleLogoUpload}
              maxSizeMB={2}
              aspectRatio="1/1"
            />
          </CardContent>
        </Card>

        {/* Store Information */}
        <Card>
          <CardHeader>
            <CardTitle>Store Information</CardTitle>
            <CardDescription>
              Basic information about your store
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="store_name">Store Name</Label>
              <Input
                id="store_name"
                value={formData.store_name}
                onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                placeholder="Lootsphere ID"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="store_description">Store Description</Label>
              <Textarea
                id="store_description"
                value={formData.store_description}
                onChange={(e) => setFormData({ ...formData, store_description: e.target.value })}
                placeholder="Your one-stop shop for digital products..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>
              How customers can reach you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="store_email">Email</Label>
                <Input
                  id="store_email"
                  type="email"
                  value={formData.store_email}
                  onChange={(e) => setFormData({ ...formData, store_email: e.target.value })}
                  placeholder="support@lootsphere.id"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="store_phone">Phone</Label>
                <Input
                  id="store_phone"
                  type="tel"
                  value={formData.store_phone}
                  onChange={(e) => setFormData({ ...formData, store_phone: e.target.value })}
                  placeholder="+62 812 3456 7890"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="store_whatsapp">WhatsApp Number</Label>
              <Input
                id="store_whatsapp"
                type="tel"
                value={formData.store_whatsapp}
                onChange={(e) => setFormData({ ...formData, store_whatsapp: e.target.value })}
                placeholder="628123456789 (without + or spaces)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="store_address">Address</Label>
              <Textarea
                id="store_address"
                value={formData.store_address}
                onChange={(e) => setFormData({ ...formData, store_address: e.target.value })}
                placeholder="Your store address..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={updateSettingMutation.isPending}>
            {updateSettingMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
