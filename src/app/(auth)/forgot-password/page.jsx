"use client";
import React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { toast } from "sonner";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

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

import { Mail, ArrowLeft, Shield, CheckCircle, Clock } from "lucide-react";
import Image from "next/image";

import { forgotPasswordSchema } from "@/schemas/auth.schema";
import axios from "axios";

const ForgotPasswordPage = () => {
  const [emailSent, setEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");

  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const router = useRouter();

  const handleSendResetLink = async (values) => {
    setIsLoading(true);
    setSentToEmail(values.email);

    if (!values.email.trim()) {
      toast.error("Please enter your email address");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post("/api/auth/forgot-password", {
        email: values.email,
      });

      if (response.data.success) {
        setEmailSent(true);
        toast.success("Password reset link has been sent to your email!");

        // Show email warning if present
        if (response.data.emailWarning) {
          setTimeout(() => {
            toast.warning(response.data.emailWarning);
          }, 1500);
        }
      }
    } catch (error) {
      console.error("Error sending reset link:", error);
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 429) {
        toast.error(
          message || "Too many requests. Please wait before trying again."
        );
      } else if (status >= 500) {
        toast.error(message || "Server error. Please try again later.");
      } else if (status === 400) {
        toast.error(
          message || "Invalid request. Please check your email address."
        );
      } else {
        // For security, always show success message even if user doesn't exist
        setEmailSent(true);
        toast.success(
          "If an account with that email exists, a password reset link has been sent."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setEmailSent(false);
    setSentToEmail("");
    form.reset();
  };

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

          {!emailSent ? (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-3xl text-foreground">Reset Password</h2>
                <p className="text-muted-foreground">
                  Enter your email address and we'll send you a secure reset
                  link.
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSendResetLink)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Email Address
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Enter your email"
                            className="h-12 border-gray-200 focus:ring-0 shadow-none rounded-lg bg-white focus:border-[#D97706] placeholder:font-light"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 text-sm font-medium text-white rounded-lg shadow-none cursor-pointer bg-amber-600 hover:bg-green-600 disabled:bg-gray-400"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Sending Reset Link...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Send Reset Link
                      </div>
                    )}
                  </Button>
                </form>
              </Form>

              <div className="text-center text-sm text-muted-foreground space-y-1">
                <div>
                  Remember your password?{" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto text-sm hover:text-opacity-80 font-medium cursor-pointer"
                    style={{ color: "#3F3FF3" }}
                    onClick={() => router.push("/login")}
                  >
                    Back to Login
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <Button
                  variant="ghost"
                  className="absolute left-8 top-8 p-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleBackToEmail}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>

                <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>

                <h2 className="text-3xl text-foreground">Check Your Email</h2>
                <p className="text-muted-foreground">
                  We've sent a password reset link to
                </p>
                <p className="text-lg font-medium text-amber-600">
                  {sentToEmail}
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-blue-800 font-medium text-sm">
                        Password Reset Instructions
                      </p>
                      <ol className="text-blue-700 text-sm space-y-1 list-decimal list-inside">
                        <li>
                          Check your email inbox for a message from Alma-Sync
                        </li>
                        <li>
                          Click the "Reset My Password" button in the email
                        </li>
                        <li>
                          You'll be taken to a secure page to set your new
                          password
                        </li>
                        <li>Log in with your new password</li>
                      </ol>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-amber-600 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-amber-800 font-medium text-sm">
                        Important Notes
                      </p>
                      <ul className="text-amber-700 text-sm space-y-1">
                        <li>• The reset link expires in 1 hour</li>
                        <li>
                          • Check your spam/junk folder if you don't see the
                          email
                        </li>
                        <li>• The link can only be used once</li>
                        <li>
                          • All your sessions will be cleared for security
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-red-600 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-red-800 font-medium text-sm">
                        Didn't request this?
                      </p>
                      <p className="text-red-700 text-sm">
                        If you didn't request a password reset, you can safely
                        ignore this email. Your account remains secure and no
                        changes will be made.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleBackToEmail}
                  variant="outline"
                  className="w-full h-12 text-sm font-medium"
                >
                  Use Different Email
                </Button>

                <div className="text-center text-sm text-muted-foreground">
                  <p>
                    Still need help?{" "}
                    <Button
                      variant="link"
                      className="p-0 h-auto text-sm hover:text-opacity-80 font-medium cursor-pointer"
                      style={{ color: "#3F3FF3" }}
                      onClick={() => window.open("mailto:support@almasync.com")}
                    >
                      Contact Support
                    </Button>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
