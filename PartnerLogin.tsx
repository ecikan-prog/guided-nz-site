import { useState } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Lock, Mail, Loader2, Handshake } from "lucide-react";

const LOGO_URL =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/4mekTYa8oNeBUfKQ3cnK9q/guided-nz-logo_186ccee0.jpg";

export default function PartnerLogin() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = trpc.partner.login.useMutation({
    onSuccess: () => {
      toast.success("Welcome back!");
      window.location.href = "/partner/dashboard";
    },
    onError: (err) => {
      toast.error(err.message || "Invalid credentials");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter your email and password");
      return;
    }
    login.mutate({ email: email.trim(), password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f4f8] to-[#e2e8f0] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] px-8 py-8 text-center">
            <img
              src={LOGO_URL}
              alt="Guided NZ Tours & Transfers"
              className="h-14 w-auto object-contain mx-auto mb-4"
            />
            <div className="flex items-center justify-center gap-2 mb-2">
              <Handshake className="w-5 h-5 text-blue-200" />
              <h1 className="text-white text-xl font-bold">Partner Portal</h1>
            </div>
            <p className="text-blue-200 text-sm">
              Access your partner dashboard, bookings & commission rates
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-gray-700 font-medium">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@yourbusiness.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  autoComplete="email"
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

            <div className="text-center pt-2 space-y-2">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <Link
                  href="/partner/register"
                  className="text-[#1e3a5f] font-semibold hover:underline"
                >
                  Register as a Partner
                </Link>
              </p>
            </div>
          </form>
        </div>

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
