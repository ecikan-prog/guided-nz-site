import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Lock, User, Loader2 } from "lucide-react";

const LOGO_URL =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/4mekTYa8oNeBUfKQ3cnK9q/guided-nz-logo_186ccee0.jpg";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = trpc.adminAuth.login.useMutation({
    onSuccess: () => {
      toast.success("Welcome back!");
      // Full page navigation ensures the browser sends the newly set cookie
      window.location.href = "/admin/dashboard";
    },
    onError: (err) => {
      toast.error(err.message || "Invalid credentials");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error("Please enter your username and password");
      return;
    }
    login.mutate({ username: username.trim(), password });
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-[#1e3a5f] px-8 py-8 text-center">
            <img
              src={LOGO_URL}
              alt="Guided NZ Tours & Transfers"
              className="h-14 w-auto object-contain mx-auto mb-4"
            />
            <h1 className="text-white text-xl font-bold">Admin Portal</h1>
            <p className="text-blue-200 text-sm mt-1">Guided NZ Tours & Transfers</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-gray-700 font-medium">
                Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-9"
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-gray-700 font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold h-11"
              disabled={login.isPending}
            >
              {login.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <p className="text-center text-xs text-gray-400 pt-2">
              This portal is for authorised staff only.
            </p>
          </form>
        </div>

        {/* Back link */}
        <p className="text-center mt-4">
          <button
            onClick={() => navigate("/")}
            className="text-sm text-gray-500 hover:text-[#1e3a5f] transition-colors"
          >
            ← Back to website
          </button>
        </p>
      </div>
    </div>
  );
}
