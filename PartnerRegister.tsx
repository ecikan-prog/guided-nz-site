import { useState } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Lock, Mail, Loader2, Handshake, Building2, User, Phone, CheckCircle,
} from "lucide-react";

const LOGO_URL =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663468633220/4mekTYa8oNeBUfKQ3cnK9q/guided-nz-logo_186ccee0.jpg";

const PARTNER_TYPES = [
  { value: "hotel", label: "Hotel / Accommodation", desc: "Hotels, motels, B&Bs, lodges" },
  { value: "agent", label: "Travel Agent / Tour Desk", desc: "Travel agencies, booking desks" },
  { value: "operator", label: "Tour Operator / Activity", desc: "Activity operators, other tour companies" },
] as const;

export default function PartnerRegister() {
  const [, navigate] = useLocation();
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    partnerType: "agent" as "hotel" | "agent" | "operator",
  });

  const register = trpc.partner.register.useMutation({
    onSuccess: () => {
      setSuccess(true);
    },
    onError: (err) => {
      toast.error(err.message || "Registration failed");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.contactPerson.trim() || !form.email.trim() || !form.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    register.mutate({
      businessName: form.businessName.trim(),
      contactPerson: form.contactPerson.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      password: form.password,
      partnerType: form.partnerType,
    });
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f0f4f8] to-[#e2e8f0] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden text-center px-8 py-12">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Submitted</h2>
            <p className="text-gray-600 mb-6">
              Thank you for registering as a partner with Guided NZ Tours. Our team will review your
              application and you'll receive an email once approved. This typically takes 1-2 business days.
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => navigate("/partner/login")}
                className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white"
              >
                Go to Login
              </Button>
              <button
                onClick={() => navigate("/")}
                className="text-sm text-gray-500 hover:text-[#1e3a5f] transition-colors"
              >
                ← Back to website
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f4f8] to-[#e2e8f0] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] px-8 py-6 text-center">
            <img
              src={LOGO_URL}
              alt="Guided NZ Tours & Transfers"
              className="h-12 w-auto object-contain mx-auto mb-3"
            />
            <div className="flex items-center justify-center gap-2 mb-1">
              <Handshake className="w-5 h-5 text-blue-200" />
              <h1 className="text-white text-xl font-bold">Partner Registration</h1>
            </div>
            <p className="text-blue-200 text-sm">
              Join our partner programme and earn commission on every booking
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 sm:px-8 py-6 space-y-4">
            {/* Partner Type */}
            <div className="space-y-2">
              <Label className="text-gray-700 font-medium">Partner Type</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PARTNER_TYPES.map((pt) => (
                  <button
                    key={pt.value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, partnerType: pt.value }))}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      form.partnerType === pt.value
                        ? "border-[#1e3a5f] bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <p className="font-medium text-sm text-gray-900">{pt.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{pt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Business Name */}
            <div className="space-y-1.5">
              <Label htmlFor="businessName" className="text-gray-700 font-medium">
                Business Name <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="businessName"
                  placeholder="Your business name"
                  value={form.businessName}
                  onChange={set("businessName")}
                  className="pl-9"
                  autoFocus
                />
              </div>
            </div>

            {/* Contact Person */}
            <div className="space-y-1.5">
              <Label htmlFor="contactPerson" className="text-gray-700 font-medium">
                Contact Person <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="contactPerson"
                  placeholder="Full name"
                  value={form.contactPerson}
                  onChange={set("contactPerson")}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-gray-700 font-medium">
                  Email <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@business.com"
                    value={form.email}
                    onChange={set("email")}
                    className="pl-9"
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-gray-700 font-medium">
                  Phone
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+64 27 000 0000"
                    value={form.phone}
                    onChange={set("phone")}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-gray-700 font-medium">
                  Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Min 8 characters"
                    value={form.password}
                    onChange={set("password")}
                    className="pl-9"
                    autoComplete="new-password"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">
                  Confirm Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={set("confirmPassword")}
                    className="pl-9"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white font-semibold h-11 mt-2"
              disabled={register.isPending}
            >
              {register.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting…
                </>
              ) : (
                "Submit Registration"
              )}
            </Button>

            <p className="text-center text-sm text-gray-600 pt-1">
              Already have an account?{" "}
              <Link
                href="/partner/login"
                className="text-[#1e3a5f] font-semibold hover:underline"
              >
                Sign In
              </Link>
            </p>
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
