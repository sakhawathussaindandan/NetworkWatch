import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Shield } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
      const data = isLogin 
        ? { username, password }
        : { username, password, email };

      await apiRequest("POST", endpoint, data);
      
      toast({
        title: isLogin ? "Login successful" : "Account created",
        description: isLogin ? "Welcome back!" : "You can now sign in",
      });

      if (!isLogin) {
        setIsLogin(true);
        setPassword("");
        setEmail("");
      } else {
        setLocation("/dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-radial from-purple-500/10 via-transparent to-transparent animate-pulse-glow" />
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      
      {/* Login container */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="backdrop-blur-xl bg-slate-900/40 border border-white/10 rounded-lg p-8 shadow-2xl shadow-glow-purple">
          {/* Logo and title */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-md bg-proton-gradient flex items-center justify-center shadow-glow-purple">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-white">Network Monitoring System</h1>
          </div>

          {/* Sign in title */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">
              {isLogin ? "Sign in" : "Create account"}
            </h2>
            <p className="text-sm text-gray-400">
              {isLogin 
                ? "Enter your account details." 
                : "Create your admin account to get started."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-300">
                {isLogin ? "Email or username" : "Username"}
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                data-testid="input-username"
                className="bg-slate-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500/20"
                placeholder={isLogin ? "Enter email or username" : "Choose a username"}
              />
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-email"
                  className="bg-slate-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500/20"
                  placeholder="Enter your email"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="input-password"
                className="bg-slate-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500/20"
                placeholder="Enter your password"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              data-testid="button-submit"
              className="w-full bg-proton-gradient hover:opacity-90 text-white font-medium shadow-glow-purple transition-all duration-200 h-11"
            >
              {isLoading ? "Please wait..." : (isLogin ? "Sign in" : "Create account")}
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsLogin(!isLogin)}
              data-testid="button-toggle-mode"
              className="w-full text-gray-400 hover:text-white hover:bg-white/5"
            >
              {isLogin ? "Create Admin Account" : "Back to Sign in"}
            </Button>

            {isLogin && (
              <button
                type="button"
                className="w-full text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                Sign in with SSO
              </button>
            )}
          </form>

          {/* Help link */}
          <div className="mt-6 text-center">
            <button className="text-sm text-gray-400 hover:text-gray-300 transition-colors inline-flex items-center gap-1">
              <span>Help</span>
              <span className="text-gray-600">?</span>
            </button>
          </div>
        </div>

        {/* Bottom features */}
        <div className="mt-8 flex items-center justify-center gap-8 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-green-500/20 flex items-center justify-center">
              <div className="w-2 h-2 bg-green-500 rounded" />
            </div>
            <span>Real-time monitoring</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-blue-500/20 flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-500 rounded" />
            </div>
            <span>Secure access</span>
          </div>
        </div>
      </div>
    </div>
  );
}
