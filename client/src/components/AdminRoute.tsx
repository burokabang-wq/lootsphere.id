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

    // Verify session with backend
    const verifySession = async () => {
      try {
        const response = await fetch('/api/trpc/adminAuth.verifySession?input=' + encodeURIComponent(JSON.stringify({ sessionId })));
        const data = await response.json();
        
        if (!data.result?.data?.valid) {
          // Session invalid or expired
          localStorage.removeItem("adminSessionId");
          alert("Session expired. Please login again.");
          window.location.href = "/admin/login";
          return;
        }
        
        // Session valid, allow access
        setIsChecking(false);
        
        // Set up periodic session check (every 5 minutes)
        const intervalId = setInterval(async () => {
          try {
            const checkResponse = await fetch('/api/trpc/adminAuth.verifySession?input=' + encodeURIComponent(JSON.stringify({ sessionId })));
            const checkData = await checkResponse.json();
            
            if (!checkData.result?.data?.valid) {
              localStorage.removeItem("adminSessionId");
              alert("Session expired. Please login again.");
              window.location.href = "/admin/login";
            }
          } catch (error) {
            console.error('Failed to verify session:', error);
          }
        }, 5 * 60 * 1000); // Every 5 minutes
        
        return () => clearInterval(intervalId);
      } catch (error) {
        console.error('Failed to verify session:', error);
        localStorage.removeItem("adminSessionId");
        window.location.href = "/admin/login";
      }
    };
    
    verifySession();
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
