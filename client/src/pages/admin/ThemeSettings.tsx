import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { themes, type ThemeName } from "@/lib/themes";
import { Check, Palette } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ThemeSettings() {
  const { toast } = useToast();
  const utils = trpc.useUtils();
  
  const { data: currentThemeSetting } = trpc.settings.getByKey.useQuery({ key: 'theme' });
  const currentTheme = (currentThemeSetting?.value as ThemeName) || 'modern';
  
  const updateThemeMutation = trpc.settings.upsert.useMutation({
    onSuccess: () => {
      utils.settings.getByKey.invalidate({ key: 'theme' });
      toast({
        title: "Tema berhasil diubah",
        description: "Tema website telah diperbarui untuk semua pengguna.",
      });
      // Reload page to apply theme changes
      window.location.reload();
    },
    onError: (error) => {
      toast({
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Pengaturan Tema</h1>
        <p className="text-muted-foreground mt-2">
          Pilih tema yang akan ditampilkan untuk semua pengguna website
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(themes).map((theme) => {
          const isSelected = currentTheme === theme.name;
          const isDark = true; // Preview in dark mode for consistency
          const colors = theme.colors[isDark ? 'dark' : 'light'];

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
                {/* Color Preview */}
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

                {/* Typography Preview */}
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

                {/* Button Style Preview */}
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
    </div>
  );
}
