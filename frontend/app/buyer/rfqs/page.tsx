"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type RFQ = {
  id: number;
  product: string;
  description: string;
  quantity: number;
  location: string;
  deadline: string;
  status: "OPEN" | "CLOSED";
  createdAt: string;
};

export default function MyRFQsPage() {
  const router = useRouter();

  const [rfqs, setRFQs] = useState<RFQ[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRFQs = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("Please log in to view your RFQs.");
          return;
        }

        const response = await fetch(`${API_URL}/api/rfqs/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load RFQs");
        }

        setRFQs(data.rfqs);
      } catch (error) {
        console.error(error);

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your RFQs."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadRFQs();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");
    router.push("/login");
  };

  const formatDeadline = (deadline: string) => {
    return new Date(deadline).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatCreatedDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#F6F7FB] text-[#0B1220]">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
          <Link href="/buyer" className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 shadow-sm shadow-indigo-200">
              <span className="text-sm font-bold text-white">Q</span>
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-slate-950">
                Quotera
              </h1>
              <p className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:block">
                Procurement workspace
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 sm:flex">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              <span className="text-xs font-semibold text-indigo-700">
                Buyer
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Header */}
        <section className="relative overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="absolute -right-24 -top-28 h-64 w-64 rounded-full bg-indigo-100/60 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 h-52 w-52 rounded-full bg-violet-100/50 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 p-6 sm:p-8 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                Buyer workspace
              </div>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                My RFQs
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-[15px]">
                Manage your requests, track supplier activity, and review
                quotations from one place.
              </p>
            </div>

            <Link
              href="/buyer/rfqs/create"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200"
            >
              <span className="text-lg leading-none">+</span>
              Create RFQ
            </Link>
          </div>
        </section>

        {/* Summary */}
        {!isLoading && !error && rfqs.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total RFQs
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                {rfqs.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Requests created
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Open
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600">
                {rfqs.filter((rfq) => rfq.status === "OPEN").length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Accepting quotations
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Closed
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-700">
                {rfqs.filter((rfq) => rfq.status === "CLOSED").length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                No longer accepting quotes
              </p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="mt-6 grid gap-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="w-full">
                    <div className="h-5 w-20 rounded-full bg-slate-200" />
                    <div className="mt-4 h-6 w-2/5 rounded-lg bg-slate-200" />
                    <div className="mt-2 h-4 w-3/5 rounded bg-slate-100" />
                  </div>

                  <div className="h-4 w-20 rounded bg-slate-100" />
                </div>

                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                  <div className="h-12 rounded-xl bg-slate-50" />
                  <div className="h-12 rounded-xl bg-slate-50" />
                  <div className="h-12 rounded-xl bg-slate-50" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="mt-6 rounded-[20px] border border-red-200 bg-white p-8 shadow-sm">
            <div className="mx-auto flex max-w-md flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                !
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-950">
                Unable to load your RFQs
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {error}
              </p>

              <Link
                href="/login"
                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Go to Login
              </Link>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && rfqs.length === 0 && (
          <div className="mt-6 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm">
            <div className="relative px-6 py-14 text-center sm:px-10 sm:py-20">
              <div className="absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-indigo-50 blur-3xl" />

              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7 text-indigo-600"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 3.5h8.5L20 8v12.5H7A2.5 2.5 0 0 1 4.5 18V6A2.5 2.5 0 0 1 7 3.5Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 3.5V8h5M8 12h8M8 15.5h6"
                  />
                </svg>
              </div>

              <h3 className="relative mt-6 text-xl font-bold tracking-tight text-slate-950">
                No RFQs yet
              </h3>

              <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Create your first request for quotation and start collecting
                competitive supplier offers.
              </p>

              <Link
                href="/buyer/rfqs/create"
                className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <span className="text-lg leading-none">+</span>
                Create your first RFQ
              </Link>
            </div>
          </div>
        )}

        {/* RFQ List */}
        {!isLoading && !error && rfqs.length > 0 && (
          <div className="mt-6 space-y-4">
            {rfqs.map((rfq) => (
              <Link
                key={rfq.id}
                href={`/buyer/rfqs/${rfq.id}`}
                className="group block overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_14px_35px_rgba(79,70,229,0.10)]"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                            rfq.status === "OPEN"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100"
                              : "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              rfq.status === "OPEN"
                                ? "bg-emerald-500"
                                : "bg-slate-400"
                            }`}
                          />
                          {rfq.status === "OPEN" ? "Open" : "Closed"}
                        </span>

                        <span className="text-[11px] font-semibold tracking-wide text-slate-400">
                          RFQ #{String(rfq.id).padStart(4, "0")}
                        </span>
                      </div>

                      <h3 className="mt-3 truncate text-lg font-bold tracking-tight text-slate-950 transition group-hover:text-indigo-700 sm:text-xl">
                        {rfq.product}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm leading-6 text-slate-500">
                        {rfq.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-500 transition group-hover:border-indigo-200 group-hover:bg-indigo-50 group-hover:text-indigo-700">
                      View RFQ
                      <span className="text-sm transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 px-4 py-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Quantity
                      </p>

                      <p className="mt-1.5 text-sm font-bold text-slate-900">
                        {rfq.quantity.toLocaleString("en-IN")} units
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 px-4 py-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Delivery location
                      </p>

                      <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                        {rfq.location}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 px-4 py-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Deadline
                      </p>

                      <p className="mt-1.5 text-sm font-bold text-slate-900">
                        {formatDeadline(rfq.deadline)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      Created {formatCreatedDate(rfq.createdAt)}
                    </span>

                    <span className="font-medium text-indigo-600 opacity-0 transition group-hover:opacity-100">
                      Open details →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}