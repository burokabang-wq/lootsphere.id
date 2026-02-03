import { useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calculator } from "lucide-react";

export default function WinRateCalculator() {
  const [totalMatches, setTotalMatches] = useState("");
  const [currentWinRate, setCurrentWinRate] = useState("");
  const [targetWinRate, setTargetWinRate] = useState("");
  const [result, setResult] = useState<number | null>(null);

  const calculateWinRate = () => {
    const total = parseFloat(totalMatches);
    const current = parseFloat(currentWinRate);
    const target = parseFloat(targetWinRate);

    if (isNaN(total) || isNaN(current) || isNaN(target)) return;
    if (target <= current) {
      setResult(0);
      return;
    }

    const currentWins = (current / 100) * total;
    const matchesNeeded = Math.ceil((currentWins - (target / 100) * total) / ((target / 100) - 1));
    setResult(matchesNeeded > 0 ? matchesNeeded : 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 py-12">
        <div className="container max-w-2xl">
          <Breadcrumb
            items={[
              { label: "Kalkulator MLBB", href: "/#calculator" },
              { label: "Win Rate" },
            ]}
          />
          <div className="text-center mb-8">
            <Calculator className="h-16 w-16 mx-auto text-primary mb-4" />
            <h1 className="text-4xl font-bold text-foreground mb-2">Kalkulator Win Rate</h1>
            <p className="text-muted-foreground">Hitung matches yang diperlukan untuk mencapai target win rate</p>
          </div>
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Win Rate Calculator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Total Pertandingan Saat Ini</Label>
                <Input type="number" value={totalMatches} onChange={(e) => setTotalMatches(e.target.value)} placeholder="1000" />
              </div>
              <div>
                <Label>Win Rate Saat Ini (%)</Label>
                <Input type="number" step="0.01" value={currentWinRate} onChange={(e) => setCurrentWinRate(e.target.value)} placeholder="55.5" />
              </div>
              <div>
                <Label>Target Win Rate (%)</Label>
                <Input type="number" step="0.01" value={targetWinRate} onChange={(e) => setTargetWinRate(e.target.value)} placeholder="60" />
              </div>
              <Button onClick={calculateWinRate} className="w-full bg-accent hover:bg-accent/90">Hitung</Button>
              {result !== null && (
                <div className="mt-4 p-4 bg-primary/10 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Matches yang harus dimenangkan:</p>
                  <p className="text-3xl font-bold text-primary">{result}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
