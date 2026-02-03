import { useEffect } from "react";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const sessionId = localStorage.getItem("adminSessionId");
    
    if (!sessionId) {
      // No session, redirect to login
      window.location.href = "/admin/login";
    }
  }, []);

  const sessionId = localStorage.getItem("adminSessionId");
  
  if (!sessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
