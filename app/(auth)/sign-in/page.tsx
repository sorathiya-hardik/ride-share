"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Bike, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { ROUTES } from "@/lib/constants";

import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import FormError from "@/components/shared/FormError";

export default function SignInPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const identifier = (formData.get("identifier") as string).trim();
    const password = formData.get("password") as string;

    if (!identifier || !password) {
      setError("Please enter your mobile/email and password.");
      return;
    }

    setError("");
    setLoading(true);
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    });
    setLoading(false);

    if (result?.error) {
      setError("Invalid credentials. Please try again.");
    } else {
      window.location.href = ROUTES.dashboard;
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-sm bg-card rounded-lg shadow-sm border border-border p-10">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-6 flex items-center justify-center bg-blue-50 rounded-lg">
            <Bike size={28} className="text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-card-foreground tracking-tight">
            Welcome back
          </h2>
          <p className="text-sm text-muted-foreground mt-2">Sign in to your account to continue</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Mobile Number or Email */}
          <div className="space-y-2">
            <Label htmlFor="identifier" className="text-sm font-medium">
              Mobile Number or Email
            </Label>
            <div className="flex items-center gap-2 h-12 px-4 bg-input border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/20">
              <Mail size={20} className="text-muted-foreground flex-shrink-0" />
              <input
                id="identifier"
                name="identifier"
                type="text"
                placeholder="johndoe@example.com"
                autoComplete="username"
                className="flex-1 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none placeholder:text-muted-foreground text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium">
              Password
            </Label>
            <div className="relative flex items-center gap-2 h-12 px-4 bg-input border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/20">
              <Lock size={20} className="text-muted-foreground flex-shrink-0" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="flex-1 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none placeholder:text-muted-foreground text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-muted-foreground hover:text-foreground flex-shrink-0 focus:outline-none"
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>

          {/* Options Row */}
          <div className="flex items-center justify-end text-sm">
            <Link href={ROUTES.forgotPassword} className="font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          {/* Error Message */}
          <FormError message={error} />

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg"
            disabled={loading}
          >
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href={ROUTES.signUp} className="font-medium text-primary hover:underline">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
