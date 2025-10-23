"use client";
import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, ArrowLeft, Loader2, Shield } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminLoginSchema } from "@/schemas/auth.schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import axios from "axios";
import { FullScreenLoader } from "@/components/loader";

const AdminLoginPage = () => {
  const router = useRouter();
  const [pageLoading, setPageLoading] = useState(true);

  const handleTokenRefresh = async () => {
    setPageLoading(true);
    console.log("Refreshing token...");

    try {
      // GET request
      const getResponse = await axios.get("/api/auth/refresh", {
        withCredentials: true,
      });
      console.log("GET response:", getResponse);

      if (!getResponse.data.success) {
        // Stop if GET fails
        setPageLoading(false);
        return;
      }

      // POST request
      const postResponse = await axios.post(
        "/api/auth/refresh",
        {},
        { withCredentials: true }
      );
      console.log("POST response:", postResponse);

      if (postResponse.data.success) {
        router.push("/");
      }
    } catch (error) {
      console.error("Error refreshing token:", error);
    } finally {
      setTimeout(() => {
        setPageLoading(false);
      }, 3000);
    }
  };
  useEffect(() => {
    setPageLoading(true);

    axios
      .post("/api/auth/refresh", {}, { withCredentials: true })
      .then((response) => {
        console.log("Admin refresh response:", response);
        if (response.data.success) {
          router.push("/admin");
        }
      })
      .catch((error) => {
        console.log("Admin not authenticated or refresh failed");
      })
      .finally(() => {
        setTimeout(() => {
          setPageLoading((prev) => false);
        }, 2000);
      });
  }, [router]);

  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function handleAdminLogin(values) {
    setIsSubmitting(true);

    try {
      // Direct backend API call instead of proxy
      const response = await axios.post(`/api/auth/login-admin`, values);
      console.log(response);

      if (response.data.success) {
        const admin = response.data.data.user;

        toast.success(`Welcome back, Administrator! 🛡️`, {
          description: `Signed in as ${admin.firstName || "Admin"} ${
            admin.lastName || ""
          }`.trim(),
          duration: 3000,
        });

        router.push("/admin");
      } else {
        throw new Error(response.data.message || "Login failed");
      }
    } catch (error) {
      let errorMessage = "Login failed";
      let description = "Please check your credentials and try again";

      if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        errorMessage = "Connection timeout";
        description =
          "The server is taking too long to respond. Please try again.";
      } else if (
        error.response?.status === 401 ||
        error.response?.status === 404
      ) {
        errorMessage = "Invalid admin credentials";
        description = "Please check your email and password";
      } else if (error.response?.status === 403) {
        errorMessage = "Access denied";
        description = "This account does not have admin privileges";
      } else if (error.response?.status === 423) {
        errorMessage = "Account temporarily locked";
        description = "Please try again after some time or contact support";
      } else if (error.response?.status === 429) {
        errorMessage = "Too many attempts";
        description = "Please wait before trying again";
      } else if (error.response?.status >= 500) {
        errorMessage = "Server error";
        description = "Please try again later";
      } else if (error.request) {
        errorMessage = "Network error";
        description =
          "Unable to connect to the server. Please check your connection.";
      }

      toast.error(errorMessage, {
        description,
        duration: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {!pageLoading ? (
        <div className="min-h-screen relative overflow-hidden py-8">
          <div className="inset-0 z-0">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              {/* Back to User Login Button */}
              <div className="mb-6 ">
                <Button
                  variant="ghost"
                  className="text-gray-600 hover:text-gray-900 hover:cursor-pointer"
                  onClick={() => router.push("/login")}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to User Login
                </Button>
              </div>

              <div className="flex justify-center mb-6">
                <div className="container flex justify-center mx-auto">
                  <img src="/almasync.png" className="h-16" alt="logo image" />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg max-w-4xl mx-auto">
                <div className="flex flex-col md:flex-row ">
                  {/* Left Side - Admin Theme */}
                  <div className="hidden md:block md:w-5/12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
                    <div
                      className="absolute inset-0 z-0 opacity-5"
                      style={{
                        backgroundImage:
                          "url('https://d8it4huxumps7.cloudfront.net/uploads/images/login/border-vector-image.png?d=943x2825')",
                        backgroundSize: "cover",
                        backgroundPosition: "center center",
                      }}
                    ></div>
                    <div className="h-full flex flex-col justify-between relative z-10">
                      <div className="p-8 flex-grow">
                        <div className="h-full flex flex-col justify-center">
                          <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-full mb-6">
                              <Shield className="h-10 w-10 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-4">
                              Administrator Panel
                            </h2>
                          </div>

                          <div className="space-y-6 text-white">
                            <div className="flex items-start space-x-3">
                              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                              <div>
                                <h4 className="font-semibold text-sm">
                                  User Management
                                </h4>
                                <p className="text-slate-300 text-xs">
                                  Manage user accounts, permissions, and access
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-3">
                              <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                              <div>
                                <h4 className="font-semibold text-sm">
                                  System Analytics
                                </h4>
                                <p className="text-slate-300 text-xs">
                                  Monitor platform performance and usage
                                  statistics
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-3">
                              <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                              <div>
                                <h4 className="font-semibold text-sm">
                                  Content Moderation
                                </h4>
                                <p className="text-slate-300 text-xs">
                                  Review and manage platform content and
                                  activities
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* <div className="bg-white/5 backdrop-blur-md p-6 border-t border-white/10">
                        <div className="text-center">
                          <p className="text-slate-300 text-xs mb-2">
                            Secured with enterprise-grade authentication
                          </p>
                          <div className="flex justify-center items-center space-x-2 text-xs">
                            <span className="px-2 py-1 bg-white/10 rounded text-slate-200">
                              🔒 Encrypted
                            </span>
                            <span className="px-2 py-1 bg-white/10 rounded text-slate-200">
                              🛡️ Protected
                            </span>
                            <span className="px-2 py-1 bg-white/10 rounded text-slate-200">
                              📊 Monitored
                            </span>
                          </div>
                        </div>
                      </div> */}
                    </div>
                  </div>

                  {/* Right Side - Login Form */}
                  <div className="w-full md:w-7/12 bg-white flex flex-col">
                    <div className="p-6 md:p-8 flex-grow flex flex-col justify-center">
                      <div className="max-w-md mx-auto w-full">
                        <div className="mb-8">
                          <div className="flex items-start space-x-2">
                            <h2 className="text-2xl font-bold text-gray-900 mb-1">
                              Admin Login
                              <span className="ml-2 inline-block">🛡️</span>
                            </h2>
                          </div>
                          <div className="space-y-3">
                            <p className="text-sm text-gray-600">
                              Sign in to access the administrator dashboard
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-full bg-red-50 text-xs font-medium text-red-700">
                                🔒 Secure Access
                              </span>
                              <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-50 text-xs font-medium text-blue-700">
                                👥 User Management
                              </span>
                              <span className="inline-flex items-center px-2 py-1 rounded-full bg-purple-50 text-xs font-medium text-purple-700">
                                📊 System Control
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-5">
                          <Form {...form}>
                            <form
                              className="space-y-5 mt-2"
                              onSubmit={form.handleSubmit(handleAdminLogin)}
                            >
                              <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-sm font-medium text-foreground">
                                      Admin Email
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        type="email"
                                        placeholder="Enter admin email address"
                                        className="h-10 border-gray-200 focus:ring-0 shadow-none rounded-lg bg-white focus:border-slate-600 placeholder:font-light"
                                        {...field}
                                        disabled={isSubmitting}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-sm font-medium text-foreground">
                                      Password
                                    </FormLabel>
                                    <FormControl>
                                      <div className="relative">
                                        <Input
                                          type={
                                            showPassword ? "text" : "password"
                                          }
                                          placeholder="Enter admin password"
                                          className="h-10 pr-10 border-gray-200 focus:ring-0 shadow-none rounded-lg bg-white focus:border-slate-600 placeholder:font-light"
                                          {...field}
                                          disabled={isSubmitting}
                                        />
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent cursor-pointer"
                                          onClick={() =>
                                            setShowPassword(!showPassword)
                                          }
                                        >
                                          {showPassword ? (
                                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                                          ) : (
                                            <Eye className="h-4 w-4 text-muted-foreground" />
                                          )}
                                        </Button>
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <div className="pt-2">
                                <Button
                                  type="submit"
                                  className="w-full h-12 text-sm font-medium bg-slate-800 hover:bg-slate-900 text-white hover:opacity-90 rounded-lg shadow-none cursor-pointer"
                                  disabled={isSubmitting || isLoading}
                                >
                                  {isSubmitting ? (
                                    <>
                                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                      Signing In...
                                    </>
                                  ) : (
                                    <>
                                      <Shield className="h-4 w-4 mr-2" />
                                      Sign In as Admin
                                    </>
                                  )}
                                </Button>
                              </div>
                            </form>
                          </Form>

                          {/* <div className="text-center text-xs mt-4 text-gray-500 border-t pt-4">
                            <div className="space-y-1">
                              <p className="font-medium">
                                🔐 Administrator Access Only
                              </p>
                              <p>
                                This area is restricted to authorized
                                administrators.
                              </p>
                              <p>
                                All login attempts are monitored and logged.
                              </p>
                            </div>
                          </div> */}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <FullScreenLoader variant="dots" text="Loading..." />
      )}
    </>
  );
};

export default AdminLoginPage;
