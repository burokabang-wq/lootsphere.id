import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "../../lib/trpc";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Shield, Lock, Key } from "lucide-react";


export default function AdminLogin() {
  const [, setLocation] = useLocation();

  
  // Step 1: Username & Password
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  // Step 2: OTP
  const [showOTP, setShowOTP] = useState(false);
  const [otpCode, setOTPCode] = useState("");
  const [adminId, setAdminId] = useState<number | null>(null);
  
  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        if (data.requiresOTP) {
          // Show OTP input
          setShowOTP(true);
          setAdminId(data.adminId!);
          // Show OTP step
        } else {
          // Login successful without 2FA
          alert(`Welcome back, ${data.username}!`);
          // Store admin session
          localStorage.setItem("adminId", String(data.adminId));
          localStorage.setItem("adminUsername", data.username!);
          // Redirect to dashboard after successful login
          setLocation("/admin/dashboard");
        }
      } else {
        alert(data.error || "Invalid credentials");
      }
    },
    onError: (error) => {
      alert(error.message);
    },
  });

  const verifyOTPMutation = trpc.adminAuth.verifyOTP.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        alert(`Welcome back, ${data.username}!`);
        // Store admin session
        localStorage.setItem("adminId", String(data.adminId));
        localStorage.setItem("adminUsername", data.username!);
        // Redirect to dashboard after successful login
        setLocation("/admin/dashboard");
      } else {
        alert(data.error || "Invalid OTP code");
      }
    },
    onError: (error) => {
      alert(error.message);
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      alert("Please enter username and password");
      return;
    }
    loginMutation.mutate({ username, password });
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 6) {
      alert("Please enter a 6-digit code");
      return;
    }
    verifyOTPMutation.mutate({ adminId: adminId!, otpCode });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <Card className="w-full max-w-md border-green-500/20 bg-gray-900/50 backdrop-blur">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-green-500/10 rounded-full">
              <Shield className="w-12 h-12 text-green-500" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            Admin Login
          </CardTitle>
          <CardDescription className="text-gray-400">
            {showOTP
              ? "Enter your Google Authenticator code"
              : "Secure access to Lootsphere ID Admin Panel"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!showOTP ? (
            // Step 1: Username & Password
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-300">
                  Username
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
                    autoComplete="username"
                    disabled={loginMutation.isPending}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  Password
                </Label>
                <div className="relative">
                  <Key className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
                    autoComplete="current-password"
                    disabled={loginMutation.isPending}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Authenticating..." : "Login"}
              </Button>

              <div className="text-center text-sm text-gray-500 mt-4">
                <p className="flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4" />
                  Protected by Google Authenticator 2FA
                </p>
              </div>
            </form>
          ) : (
            // Step 2: OTP Verification
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otpCode" className="text-gray-300">
                  6-Digit Code
                </Label>
                <Input
                  id="otpCode"
                  type="text"
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOTPCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="text-center text-2xl tracking-widest bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
                  maxLength={6}
                  autoComplete="one-time-code"
                  disabled={verifyOTPMutation.isPending}
                  autoFocus
                />
              </div>

              <div className="text-sm text-gray-400 text-center">
                Open Google Authenticator app and enter the 6-digit code
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                  onClick={() => {
                    setShowOTP(false);
                    setOTPCode("");
                    setAdminId(null);
                  }}
                  disabled={verifyOTPMutation.isPending}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  disabled={verifyOTPMutation.isPending}
                >
                  {verifyOTPMutation.isPending ? "Verifying..." : "Verify"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
