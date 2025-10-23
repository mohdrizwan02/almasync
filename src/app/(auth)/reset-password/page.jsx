"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { Eye, EyeOff, Shield, CheckCircle, XCircle, Clock } from "lucide-react";
import Image from "next/image";
import axios from "axios";

const ResetPasswordPage = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validatingToken, setValidatingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  // Enhanced password validation
  const validatePassword = (pwd) => {
    const hasLowercase = /[a-z]/.test(pwd);
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecialChar = /[@$!%*?&]/.test(pwd);
    const minLength = pwd.length >= 8;

    return {
      minLength,
      hasLowercase,
      hasUppercase,
      hasNumber,
      hasSpecialChar,
      isValid:
        minLength &&
        hasLowercase &&
        hasUppercase &&
        hasNumber &&
        hasSpecialChar,
    };
  };

  const passwordValidation = validatePassword(password);
  const isFormValid =
    passwordValidation.isValid && password === confirmPassword;

  // Validate token on component mount
  useEffect(() => {
    const validateResetToken = async () => {
      if (!token) {
        setTokenError("No reset token provided");
        setTokenValid(false);
        setValidatingToken(false);
        return;
      }

      try {
        const response = await axios.post("/api/auth/validate-reset-token", {
          token: token,
        });

        if (response.data.success) {
          setTokenValid(true);
          setTokenError("");
        } else {
          setTokenValid(false);
          setTokenError(response.data.message || "Invalid reset token");
        }
      } catch (error) {
        console.error("Token validation error:", error);
        const status = error.response?.status;
        const message = error.response?.data?.message;

        setTokenValid(false);
        if (status === 400 || status === 401) {
          setTokenError(message || "Invalid or expired reset token");
        } else if (status === 404) {
          setTokenError("Reset token not found");
        } else {
          setTokenError("Unable to validate reset token");
        }
      } finally {
        setValidatingToken(false);
      }
    };

    validateResetToken();
  }, [token]);

  // Redirect to login if token is invalid
  useEffect(() => {
    if (!validatingToken && !tokenValid) {
      const timer = setTimeout(() => {
        router.push("/login?message=invalid-reset-token");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [validatingToken, tokenValid, router]);

  const handleResetPassword = async () => {
    if (!tokenValid) {
      toast.error("Invalid reset token. Redirecting to login...");
      router.push("/login");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords don't match!");
      return;
    }

    if (!passwordValidation.isValid) {
      toast.error("Please ensure your password meets all requirements");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post("/api/auth/reset-password", {
        token,
        newPassword: password,
      });

      if (response.data.success) {
        toast.success(
          "Password reset successfully! All sessions have been cleared for security.",
          { duration: 4000 }
        );

        setTimeout(() => {
          toast.info("You will need to log in with your new password.", {
            duration: 3000,
          });
        }, 1000);

        // Clear form data and redirect
        setTimeout(() => {
          setPassword("");
          setConfirmPassword("");
          router.push("/login?message=password-reset-success");
        }, 2500);
      } else {
        toast.error(response.data.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Password reset failed:", error);
      const status = error?.response?.status;
      const message = error?.response?.data?.message;

      if (status === 400) {
        if (message && message.includes("same as current")) {
          toast.error(
            "New password must be different from your current password."
          );
        } else if (message && message.includes("session expired")) {
          toast.error(
            "Reset session has expired. Please request a new password reset."
          );
          setTimeout(() => {
            router.push("/forgot-password");
          }, 2000);
        } else {
          toast.error(message || "Invalid request. Please try again.");
        }
      } else if (status === 401) {
        toast.error(
          "Reset token has expired. Please request a new password reset."
        );
        setTimeout(() => {
          router.push("/forgot-password");
        }, 2000);
      } else if (status === 404) {
        toast.error("User not found. Please try again.");
        setTimeout(() => {
          router.push("/forgot-password");
        }, 2000);
      } else if (status >= 500) {
        toast.error(message || "Server error. Please try again later.");
      } else {
        toast.error(message || "Password reset failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Loading screen while validating token
  if (validatingToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-medium text-gray-700">
            Validating reset token...
          </h2>
          <p className="text-gray-500 mt-2">
            Please wait while we verify your password reset link.
          </p>
        </div>
      </div>
    );
  }

  // Invalid token screen
  if (!tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className="flex justify-center mb-8">
            <Image
              src="/almasync.png"
              width={200}
              height={50}
              alt="AlmaSync Logo"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Invalid Reset Link
            </h2>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 font-medium">{tokenError}</p>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <p>This could happen if:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>The reset link has expired (links expire after 1 hour)</li>
                <li>The link has already been used</li>
                <li>The link was copied incorrectly</li>
              </ul>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>Redirecting to login in 3 seconds...</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => router.push("/forgot-password")}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
            >
              Request New Reset Link
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/login")}
              className="w-full"
            >
              Back to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Valid token - show password reset form
  return (
    <div className="min-h-screen flex font-sans">
      <div className="w-full flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-8">
          <div className="flex justify-center mb-8">
            <Image
              src="/almasync.png"
              width={200}
              height={50}
              alt="AlmaSync Logo"
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-2 text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>

              <h2 className="text-3xl text-foreground">Reset Your Password</h2>
              <p className="text-muted-foreground">
                Your reset link is valid. Please enter your new password below.
              </p>

              <div className="flex items-center justify-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                <Shield className="w-4 h-4" />
                <span>Secure password reset session verified</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-foreground"
                >
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 border-gray-200 focus:ring-0 shadow-none rounded-lg bg-white focus:border-[#D97706] pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium text-foreground"
                >
                  Confirm New Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-12 border-gray-200 focus:ring-0 shadow-none rounded-lg bg-white focus:border-[#D97706] pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </div>

              {password && confirmPassword && password !== confirmPassword && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <Shield className="w-4 h-4" />
                  Passwords don't match
                </p>
              )}

              {/* Password Requirements */}
              {password && (
                <div className="space-y-1 text-xs">
                  <div className="text-gray-600 font-medium">
                    Password Requirements:
                  </div>
                  <div
                    className={`flex items-center gap-1 ${passwordValidation.minLength ? "text-green-600" : "text-red-500"}`}
                  >
                    {passwordValidation.minLength ? "✓" : "✗"} At least 8
                    characters
                  </div>
                  <div
                    className={`flex items-center gap-1 ${passwordValidation.hasLowercase ? "text-green-600" : "text-red-500"}`}
                  >
                    {passwordValidation.hasLowercase ? "✓" : "✗"} Lowercase
                    letter (a-z)
                  </div>
                  <div
                    className={`flex items-center gap-1 ${passwordValidation.hasUppercase ? "text-green-600" : "text-red-500"}`}
                  >
                    {passwordValidation.hasUppercase ? "✓" : "✗"} Uppercase
                    letter (A-Z)
                  </div>
                  <div
                    className={`flex items-center gap-1 ${passwordValidation.hasNumber ? "text-green-600" : "text-red-500"}`}
                  >
                    {passwordValidation.hasNumber ? "✓" : "✗"} Number (0-9)
                  </div>
                  <div
                    className={`flex items-center gap-1 ${passwordValidation.hasSpecialChar ? "text-green-600" : "text-red-500"}`}
                  >
                    {passwordValidation.hasSpecialChar ? "✓" : "✗"} Special
                    character (@$!%*?&)
                  </div>
                </div>
              )}
            </div>

            <Button
              onClick={handleResetPassword}
              disabled={!isFormValid || isLoading}
              className="w-full h-12 text-sm font-medium text-white rounded-lg shadow-none cursor-pointer bg-amber-600 hover:bg-green-600 disabled:bg-gray-400"
            >
              {isLoading ? "Resetting Password..." : "Reset Password"}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              <p>
                Remember your password?{" "}
                <Button
                  variant="link"
                  className="p-0 h-auto text-sm hover:text-opacity-80 font-medium cursor-pointer"
                  style={{ color: "#3F3FF3" }}
                  onClick={() => router.push("/login")}
                >
                  Back to Login
                </Button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
