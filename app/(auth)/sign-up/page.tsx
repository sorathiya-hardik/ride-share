"use client";

import { useState } from "react";
import Link from "next/link";
import { Bike, Eye, EyeOff, CheckCircle } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FormError from "@/components/shared/FormError";
import { registerUser } from "@/lib/actions/auth.actions";
import { toast } from "sonner";

interface FieldError {
  name?: string;
  mobile?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function SignUpPage() {
  const [errors, setErrors] = useState<FieldError>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function validate(formData: FormData): FieldError {
    const errs: FieldError = {};
    const name = formData.get("name") as string;
    const mobile = formData.get("mobile") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (!name || name.trim().length < 2) errs.name = "Name must be at least 2 characters";
    if (!mobile || !/^\d{10}$/.test(mobile)) errs.mobile = "Enter a valid 10-digit mobile number";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = "Enter a valid email address";
    if (!password || password.length < 8) errs.password = "Password must be at least 8 characters";
    if (password !== confirmPassword) errs.confirmPassword = "Passwords do not match";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const errs = validate(formData);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    const result = await registerUser(formData);
    setLoading(false);
    if ("error" in result) {
      toast.error(result.error);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm bg-card rounded-lg shadow-sm border border-border p-10 text-center">
          <div className="flex justify-center mb-6">
            <CheckCircle size={56} className="text-success" />
          </div>
          <h2 className="text-2xl font-semibold text-card-foreground mb-2">Account created!</h2>
          <p className="text-sm text-muted-foreground mb-8">
            You can now sign in with your mobile number and password.
          </p>
          <Link
            href={ROUTES.signIn}
            className="inline-block w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg flex items-center justify-center"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-sm bg-card rounded-lg shadow-sm border border-border p-10">
        {/* Header Section with Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-9 h-9 flex items-center justify-center bg-primary rounded-lg">
              <Bike size={22} className="text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">BikeShare</span>
          </div>
          <h2 className="text-2xl font-semibold text-card-foreground mb-2">Create an Account</h2>
          <p className="text-sm text-muted-foreground">
            Join the community and start riding together.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Full Name
            </Label>
            <Input
              id="name"
              name="name"
              placeholder="Rahul Sharma"
              className="h-11 bg-background border-border focus:ring-2 focus:ring-primary/20"
            />
            <FormError message={errors.name} />
          </div>

          {/* Mobile Number */}
          <div className="space-y-2">
            <Label htmlFor="mobile" className="text-sm font-medium">
              Mobile Number
            </Label>
            <div className="flex items-center gap-2 h-11 px-4 bg-background border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/20">
              <span className="text-foreground font-medium text-sm">+91</span>
              <div className="w-px h-6 bg-border" />
              <input
                id="mobile"
                name="mobile"
                type="tel"
                placeholder="98765 43210"
                maxLength={10}
                className="flex-1 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none placeholder:text-muted-foreground text-sm"
              />
            </div>
            <FormError message={errors.mobile} />
          </div>

          {/* Email (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium flex justify-between">
              Email
              <span className="text-xs text-muted-foreground font-normal">(Optional)</span>
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="rahul@example.com"
              className="h-11 bg-background border-border focus:ring-2 focus:ring-primary/20"
            />
            <FormError message={errors.email} />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium">
              Password
            </Label>
            <div className="relative flex items-center gap-2 h-11 px-4 bg-background border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/20">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="flex-1 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none placeholder:text-muted-foreground text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-muted-foreground hover:text-foreground flex-shrink-0 focus:outline-none"
              >
                {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
            <FormError message={errors.password} />
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-sm font-medium">
              Confirm Password
            </Label>
            <div className="relative flex items-center gap-2 h-11 px-4 bg-background border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/20">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                className="flex-1 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none placeholder:text-muted-foreground text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-muted-foreground hover:text-foreground flex-shrink-0 focus:outline-none"
              >
                {showConfirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
            <FormError message={errors.confirmPassword} />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg mt-6"
            disabled={loading}
          >
            {loading ? "Creating account…" : "Create Account"}
          </Button>
        </form>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={ROUTES.signIn} className="font-semibold text-primary hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
