"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("buyer");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setSuccess("Account created successfully! Redirecting...");

      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F6F7FB] px-5 py-8 sm:px-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-indigo-100/70 blur-3xl" />

        <div className="absolute bottom-[-200px] left-[-120px] h-[400px] w-[400px] rounded-full bg-violet-100/50 blur-3xl" />

        <div className="absolute right-[-100px] top-1/3 h-[300px] w-[300px] rounded-full bg-blue-100/40 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left side */}
          <div className="relative hidden overflow-hidden bg-[#0B1220] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
            {/* Decorative gradients */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />

            <div className="relative">
              {/* Brand */}
              <Link
                href="/"
                className="inline-flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold shadow-lg shadow-indigo-900/30">
                  Q
                </div>

                <span className="text-xl font-bold tracking-tight">
                  Quotera
                </span>
              </Link>

              {/* Hero copy */}
              <div className="mt-24 max-w-md">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-indigo-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  Built for B2B
                </div>

                <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                  Build better
                  <span className="block bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
                    business connections.
                  </span>
                </h1>

                <p className="mt-6 text-base leading-7 text-slate-400">
                  Create RFQs, discover opportunities, and connect
                  with suppliers through a simple B2B marketplace.
                </p>
              </div>
            </div>

            {/* Bottom */}
            <div className="relative">
              <div className="mb-6 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs font-semibold text-slate-300">
                    Buyers
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Create RFQs
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs font-semibold text-slate-300">
                    Suppliers
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Submit quotes
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs font-semibold text-slate-300">
                    Quotera
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Connect both
                  </p>
                </div>
              </div>

              <p className="text-xs font-medium text-slate-500">
                Simple. Professional. Built for business.
              </p>
            </div>
          </div>

          {/* Right side */}
          <div className="relative bg-white p-7 sm:p-10 lg:p-12">
            <div className="mx-auto max-w-md">
              {/* Back */}
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
              >
                <span>←</span>
                Back to Quotera
              </Link>

              {/* Heading */}
              <div className="mt-8">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 lg:hidden">
                  Q
                </div>

                <h2 className="text-3xl font-bold tracking-tight text-slate-950">
                  Create your account
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Join Quotera as a buyer or supplier and start
                  connecting with businesses.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600">
                    !
                  </div>

                  <p className="text-sm leading-5 text-red-700">
                    {error}
                  </p>
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-600">
                    ✓
                  </div>

                  <p className="text-sm leading-5 text-emerald-700">
                    {success}
                  </p>
                </div>
              )}

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                className="mt-7 space-y-5"
              >
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full name
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    autoComplete="name"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                      placeholder="Create a password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 transition hover:text-indigo-600"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Use at least 8 characters for better security.
                  </p>
                </div>

                {/* Role */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Account type
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Buyer */}
                    <button
                      type="button"
                      onClick={() => setRole("buyer")}
                      className={`group rounded-xl border p-4 text-left transition ${
                        role === "buyer"
                          ? "border-indigo-500 bg-indigo-50 ring-4 ring-indigo-500/10"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${
                            role === "buyer"
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          B
                        </div>

                        {role === "buyer" && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                            ✓
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-3 text-sm font-semibold ${
                          role === "buyer"
                            ? "text-indigo-900"
                            : "text-slate-700"
                        }`}
                      >
                        Buyer
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Create RFQs and receive quotations.
                      </p>
                    </button>

                    {/* Supplier */}
                    <button
                      type="button"
                      onClick={() => setRole("supplier")}
                      className={`group rounded-xl border p-4 text-left transition ${
                        role === "supplier"
                          ? "border-violet-500 bg-violet-50 ring-4 ring-violet-500/10"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${
                            role === "supplier"
                              ? "bg-violet-600 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          S
                        </div>

                        {role === "supplier" && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
                            ✓
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-3 text-sm font-semibold ${
                          role === "supplier"
                            ? "text-violet-900"
                            : "text-slate-700"
                        }`}
                      >
                        Supplier
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Discover RFQs and submit quotations.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <span className="transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Login */}
              <div className="mt-7 flex items-center justify-center gap-1.5 text-sm text-slate-500">
                <span>Already have an account?</span>

                <Link
                  href="/login"
                  className="font-semibold text-indigo-600 transition hover:text-indigo-700"
                >
                  Log in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}