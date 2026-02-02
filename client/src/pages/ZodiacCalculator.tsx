import { useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Star } from "lucide-react";

export default function ZodiacCalculator() {
  const [diamonds, setDiamonds] = useState([100]);
  const estimatedDraws = Math.floor(diamonds[0] / 300);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 py-12">
        <div className="container max-w-2xl">
          <div className="text-center mb-8">
            <Star className="h-16 w-16 mx-auto text-primary mb-4" />
            <h1 className="text-4xl font-bold text-foreground mb-2">Zodiac Skins Calculator</h1>
            <p className="text-muted-foreground">Estimasi diamond untuk Zodiac Skins Mobile Legends</p>
          </div>
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Hitung Estimasi Draw</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Jumlah Diamond: {diamonds[0]}</Label>
                <Slider value={diamonds} onValueChange={setDiamonds} max={15000} step={100} className="mt-4" />
              </div>
              <div className="mt-6 p-6 bg-primary/10 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-2">Estimasi Draw:</p>
                <p className="text-4xl font-bold text-primary">{estimatedDraws} Draw</p>
                <p className="text-xs text-muted-foreground mt-2">*300 diamond per draw</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
