import { useEffect, useState } from "react";
import { useLocation } from "wouter";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const sessionId = localStorage.getItem("adminSessionId");
    
    if (!sessionId) {
      // No session, redirect to login
      window.location.href = "/admin/login";
      return;
    }

    // Session exists, allow access
    setIsChecking(false);
  }, []);

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
