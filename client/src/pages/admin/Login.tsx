import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Shield, Loader2 } from "lucide-react";

export default function AdminLogin() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "admin") {
        // Already logged in as admin, redirect to dashboard
        setLocation("/admin");
      } else {
        // Logged in but not admin
        setLocation("/?error=unauthorized");
      }
    }
  }, [user, loading, setLocation]);

  const handleLogin = () => {
    // Redirect to Manus OAuth login
    window.location.href = getLoginUrl();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
      <div className="w-full max-w-md p-8">
        <div className="bg-card border border-border rounded-lg p-8 shadow-lg">
          {/* Logo & Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Admin Login</h1>
            <p className="text-muted-foreground text-sm">
              Secure access for administrators only
            </p>
          </div>

          {/* Login Button */}
          <Button
            onClick={handleLogin}
            className="w-full"
            size="lg"
          >
            Login with Manus OAuth
          </Button>

          {/* Security Notice */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground text-center">
              🔒 This area is restricted to authorized administrators only.
              All access attempts are logged and monitored.
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          Need help? Contact system administrator
        </p>
      </div>
    </div>
  );
}
