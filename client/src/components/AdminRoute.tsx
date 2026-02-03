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

    // Verify session with backend (with retry mechanism)
    const verifySession = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/trpc/adminAuth.verifySession?input=' + encodeURIComponent(JSON.stringify({ sessionId })));
        const data = await response.json();
        
        if (!data.result?.data?.valid) {
          // Retry up to 3 times with 1 second delay (for newly created sessions)
          if (retryCount < 3) {
            console.log(`Session validation failed, retrying (${retryCount + 1}/3)...`);
            await new Promise(resolve => setTimeout(resolve, 1000));
            return verifySession(retryCount + 1);
          }
          
          // Session invalid or expired after retries
          console.error('Session validation failed after 3 retries');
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
        // Retry on network error
        if (retryCount < 3) {
          console.log(`Network error, retrying (${retryCount + 1}/3)...`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          return verifySession(retryCount + 1);
        }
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
