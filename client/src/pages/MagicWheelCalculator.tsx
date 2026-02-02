import { useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Sparkles } from "lucide-react";

export default function MagicWheelCalculator() {
  const [diamonds, setDiamonds] = useState([50]);
  const estimatedSpins = Math.floor(diamonds[0] / 60);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 py-12">
        <div className="container max-w-2xl">
          <div className="text-center mb-8">
            <Sparkles className="h-16 w-16 mx-auto text-primary mb-4" />
            <h1 className="text-4xl font-bold text-foreground mb-2">Magic Wheel Calculator</h1>
            <p className="text-muted-foreground">Estimasi diamond untuk Magic Wheel Mobile Legends</p>
          </div>
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Hitung Estimasi Spin</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Jumlah Diamond: {diamonds[0]}</Label>
                <Slider value={diamonds} onValueChange={setDiamonds} max={10000} step={50} className="mt-4" />
              </div>
              <div className="mt-6 p-6 bg-primary/10 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-2">Estimasi Spin:</p>
                <p className="text-4xl font-bold text-primary">{estimatedSpins} Spin</p>
                <p className="text-xs text-muted-foreground mt-2">*60 diamond per spin</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
