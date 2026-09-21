"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Quotation = {
  id: number;
  price: number;
  deliveryTime: number;
  message: string | null;
  createdAt: string;
  rfq: {
    id: number;
    product: string;
    location: string;
    deadline: string;
    status: "OPEN" | "CLOSED";
  };
};

export default function SupplierQuotationsPage() {
  const router = useRouter();

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadQuotations = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("Please log in to view your quotations.");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/quotations/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load quotations"
          );
        }

        setQuotations(data.quotations);
      } catch (error) {
        console.error(error);

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your quotations."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadQuotations();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");

    router.push("/login");
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDeadline = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const activeCount = quotations.filter(
    (quotation) => quotation.rfq.status === "OPEN"
  ).length;

  const closedCount = quotations.filter(
    (quotation) => quotation.rfq.status === "CLOSED"
  ).length;

  return (
    <main className="min-h-screen bg-[#F6F7FB] text-[#0B1220]">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
          <Link
            href="/supplier"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-600/20">
              Q
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950">
                Quotera
              </h1>
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Supplier workspace
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-5">
            <Link
              href="/supplier"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Browse RFQs
            </Link>

            <Link
              href="/supplier/quotations"
              className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700"
            >
              My Quotations
            </Link>

            <span className="hidden border-l border-slate-200 pl-5 text-sm font-medium text-slate-500 md:block">
              Supplier
            </span>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              Supplier workspace
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              My Quotations
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Track every quotation you have submitted and stay on top
              of active opportunities.
            </p>
          </div>

          {!isLoading && !error && quotations.length > 0 && (
            <Link
              href="/supplier"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/25"
            >
              Browse RFQs
              <span>→</span>
            </Link>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading your quotations...
            </p>
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                !
              </div>

              <div>
                <p className="font-semibold text-red-800">
                  Unable to load quotations
                </p>

                <p className="mt-1 text-sm leading-6 text-red-700">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !error && quotations.length === 0 && (
          <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative px-6 py-16 text-center sm:px-10">
              <div className="absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-indigo-100/60 blur-3xl" />

              <div className="relative">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xl font-bold text-white shadow-xl shadow-indigo-600/20">
                  Q
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-950">
                  No quotations yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Browse available RFQs and submit your first quotation
                  to start building your supplier activity.
                </p>

                <Link
                  href="/supplier"
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  Browse available RFQs
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Quotations */}
        {!isLoading && !error && quotations.length > 0 && (
          <>
            {/* Stats */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Total Quotations
                  </p>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
                    Q
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
                  {quotations.length}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  All submitted quotations
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Active Submissions
                  </p>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
                  {activeCount}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Submitted to open RFQs
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    Closed RFQs
                  </p>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                    ✓
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
                  {closedCount}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  No longer accepting quotes
                </p>
              </div>
            </div>

            {/* Section header */}
            <div className="mt-10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-950">
                  Submitted quotations
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest quotation activity
                </p>
              </div>

              <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 sm:block">
                {quotations.length}{" "}
                {quotations.length === 1
                  ? "quotation"
                  : "quotations"}
              </span>
            </div>

            {/* List */}
            <div className="mt-5 space-y-4">
              {quotations.map((quotation) => (
                <div
                  key={quotation.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                      {/* RFQ Information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              quotation.rfq.status === "OPEN"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                quotation.rfq.status === "OPEN"
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />

                            {quotation.rfq.status === "OPEN"
                              ? "Open"
                              : "Closed"}
                          </span>

                          <span className="rounded-full bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-400">
                            RFQ #
                            {String(quotation.rfq.id).padStart(
                              4,
                              "0"
                            )}
                          </span>
                        </div>

                        <h3 className="mt-4 text-xl font-bold tracking-tight text-slate-950 transition group-hover:text-indigo-700">
                          {quotation.rfq.product}
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                          <span className="flex items-center gap-2">
                            <span className="text-slate-400">⌖</span>
                            {quotation.rfq.location}
                          </span>

                          <span className="flex items-center gap-2">
                            <span className="text-slate-400">◷</span>
                            Deadline:{" "}
                            {formatDeadline(
                              quotation.rfq.deadline
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Quotation Information */}
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:min-w-[470px]">
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                            Quoted Price
                          </p>

                          <p className="mt-2 text-lg font-bold text-slate-950">
                            ₹
                            {quotation.price.toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Delivery
                          </p>

                          <p className="mt-2 text-lg font-bold text-slate-950">
                            {quotation.deliveryTime}
                            <span className="ml-1 text-xs font-medium text-slate-400">
                              days
                            </span>
                          </p>
                        </div>

                        <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:col-span-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Submitted
                          </p>

                          <p className="mt-2 text-sm font-bold text-slate-950">
                            {formatDate(
                              quotation.createdAt
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    {quotation.message && (
                      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Message / Notes
                          </p>
                        </div>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {quotation.message}
                        </p>
                      </div>
                    )}

                    {/* Action */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
                      <p className="text-xs text-slate-400">
                        Quotation #{quotation.id}
                      </p>

                      <Link
                        href={`/supplier/rfqs/${quotation.rfq.id}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        View RFQ
                        <span className="transition-transform group-hover:translate-x-0.5">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}