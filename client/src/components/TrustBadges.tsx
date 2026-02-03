import { Shield, Zap, Clock } from "lucide-react";

export default function TrustBadges() {
  const badges = [
    {
      icon: Shield,
      title: "100% Aman",
      description: "Transaksi terjamin aman",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      icon: Zap,
      title: "Proses Instan",
      description: "Top-up langsung masuk",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
    {
      icon: Clock,
      title: "24/7 Support",
      description: "Siap membantu kapan saja",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      {badges.map((badge, index) => {
        const Icon = badge.icon;
        return (
          <div
            key={index}
            className={`${badge.bgColor} rounded-lg p-4 md:p-6 flex items-center gap-4 border border-border/50 hover:border-border transition-all`}
          >
            <div className={`${badge.color} ${badge.bgColor} rounded-full p-3`}>
              <Icon className="h-6 w-6 md:h-8 md:w-8" />
            </div>
            <div>
              <h3 className="font-bold text-foreground text-sm md:text-base">{badge.title}</h3>
              <p className="text-muted-foreground text-xs md:text-sm">{badge.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
