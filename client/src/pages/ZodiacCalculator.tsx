import { useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Star } from "lucide-react";

export default function ZodiacCalculator() {
  const [currentSpins, setCurrentSpins] = useState([0]);
  
  const TOTAL_SPINS_FOR_ZODIAC = 100;
  const DIAMONDS_PER_SPIN = 20;
  
  const remainingSpins = TOTAL_SPINS_FOR_ZODIAC - currentSpins[0];
  const diamondsNeeded = remainingSpins * DIAMONDS_PER_SPIN;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 py-12">
        <div className="container max-w-2xl">
          <Breadcrumb
            items={[
              { label: "Kalkulator MLBB", href: "/#calculator" },
              { label: "Zodiac Skin" },
            ]}
          />
          <div className="text-center mb-8">
            <Star className="h-16 w-16 mx-auto text-primary mb-4" />
            <h1 className="text-4xl font-bold text-foreground mb-2">Zodiac Skins Calculator</h1>
            <p className="text-muted-foreground">Hitung diamond yang dibutuhkan untuk Zodiac Skin</p>
          </div>
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Hitung Diamond yang Dibutuhkan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Spin yang Sudah Dilakukan: {currentSpins[0]}</Label>
                <Slider 
                  value={currentSpins} 
                  onValueChange={setCurrentSpins} 
                  max={TOTAL_SPINS_FOR_ZODIAC} 
                  step={1} 
                  className="mt-4" 
                />
              </div>
              
              <div className="grid gap-4">
                <div className="p-6 bg-primary/10 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground mb-2">Spin yang Tersisa:</p>
                  <p className="text-4xl font-bold text-primary">{remainingSpins} Spin</p>
                </div>
                
                <div className="p-6 bg-purple-500/10 rounded-lg text-center border-2 border-purple-500/20">
                  <p className="text-sm text-muted-foreground mb-2">Diamond yang Dibutuhkan:</p>
                  <p className="text-4xl font-bold text-purple-500">{diamondsNeeded.toLocaleString('id-ID')} 💎</p>
                  <p className="text-xs text-muted-foreground mt-2">*20 diamond per spin</p>
                </div>
              </div>

              <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border">
                <p>Total spin untuk mendapatkan Zodiac Skin: <span className="font-bold text-foreground">{TOTAL_SPINS_FOR_ZODIAC} spin</span></p>
                <p className="mt-1">Total diamond maksimal: <span className="font-bold text-foreground">{(TOTAL_SPINS_FOR_ZODIAC * DIAMONDS_PER_SPIN).toLocaleString('id-ID')} diamond</span></p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
