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
  _count: {
    quotations: number;
  };
};

export default function BuyerDashboard() {
  const router = useRouter();

  const [rfqs, setRFQs] = useState<RFQ[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRFQs = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("You are not logged in.");
          return;
        }

        const response = await fetch(`${API_URL}/api/rfqs/my`, {
          method: "GET",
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
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Something went wrong while loading RFQs.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadRFQs();
  }, []);

  /* =========================
     DASHBOARD STATS
  ========================= */

  const activeRFQs = rfqs.filter(
    (rfq) => rfq.status === "OPEN"
  ).length;

  const quotationsReceived = rfqs.reduce(
    (total, rfq) => total + rfq._count.quotations,
    0
  );

  const closingSoon = rfqs.filter((rfq) => {
    if (rfq.status !== "OPEN") {
      return false;
    }

    const deadline = new Date(rfq.deadline).getTime();
    const now = Date.now();

    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    return deadline > now && deadline - now <= sevenDays;
  }).length;

  /* =========================
     DATE FORMATTER
  ========================= */

  const formatDeadline = (deadline: string) => {
    return new Date(deadline).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const isClosingSoon = (deadline: string) => {
    const deadlineTime = new Date(deadline).getTime();
    const now = Date.now();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    return deadlineTime > now && deadlineTime - now <= sevenDays;
  };

  /* =========================
     LOGOUT
  ========================= */

  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");

    router.push("/login");
  };

  return (
    <main className="min-h-screen bg-[#F6F7FB] text-[#0B1220]">

      {/* =========================
          NAVBAR
      ========================= */}

      <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">

          <Link
            href="/buyer"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-sm font-extrabold text-white shadow-lg shadow-indigo-200">
              Q
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950">
                Quotera
              </h1>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">

            <div className="hidden items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                B
              </span>

              <span className="text-sm font-semibold text-indigo-900">
                Buyer
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
            >
              Logout
            </button>

          </div>
        </div>
      </nav>

      {/* =========================
          MAIN CONTENT
      ========================= */}

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10">

        {/* =========================
            HERO
        ========================= */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#172554] to-[#312E81] px-6 py-8 shadow-xl shadow-indigo-100 sm:px-9 sm:py-10">

          {/* Decorative elements */}

          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">

            <div className="max-w-2xl">

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                <span className="text-xs font-semibold text-indigo-100">
                  Buyer workspace
                </span>
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Welcome back.
                <span className="block text-indigo-300">
                  Let&apos;s get better quotes.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Create and manage your RFQs, track supplier responses,
                and compare quotations from one place.
              </p>

            </div>

            <Link
              href="/buyer/rfqs/create"
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-indigo-700 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <span className="text-lg leading-none">+</span>
              Create RFQ
              <span className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </Link>

          </div>
        </section>

        {/* =========================
            STATS
        ========================= */}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total RFQs */}

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total RFQs
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                  {isLoading ? "—" : rfqs.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h4M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 3v5h5"
                  />
                </svg>
              </div>

            </div>

            <div className="mt-4 h-1 w-12 rounded-full bg-indigo-500 transition-all group-hover:w-20" />

          </div>

          {/* Active RFQs */}

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-100/50">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Active RFQs
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                  {isLoading ? "—" : activeRFQs}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3v18M3 12h18"
                  />
                </svg>
              </div>

            </div>

            <div className="mt-4 h-1 w-12 rounded-full bg-emerald-500 transition-all group-hover:w-20" />

          </div>

          {/* Quotations */}

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Quotations Received
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                  {isLoading ? "—" : quotationsReceived}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h10"
                  />
                </svg>
              </div>

            </div>

            <div className="mt-4 h-1 w-12 rounded-full bg-violet-500 transition-all group-hover:w-20" />

          </div>

          {/* Closing Soon */}

          <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-lg hover:shadow-amber-100/50">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Closing Soon
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
                  {isLoading ? "—" : closingSoon}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 7v5l3 2"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                  />
                </svg>
              </div>

            </div>

            <div className="mt-4 h-1 w-12 rounded-full bg-amber-500 transition-all group-hover:w-20" />

          </div>

        </section>

        {/* =========================
            RECENT RFQs
        ========================= */}

        <section className="mt-10">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold tracking-tight text-slate-950">
                  Recent RFQs
                </h3>

                {!isLoading && rfqs.length > 0 && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                    {rfqs.length}
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Your recently created requests for quotation.
              </p>
            </div>

            <Link
              href="/buyer/rfqs"
              className="group inline-flex items-center gap-1 text-sm font-bold text-indigo-600 transition hover:text-indigo-700"
            >
              View all
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>

          {/* RFQ LIST */}

          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {isLoading ? (

              <div className="p-12 text-center">

                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />

                <p className="mt-4 text-sm font-medium text-slate-500">
                  Loading your RFQs...
                </p>

              </div>

            ) : error ? (

              <div className="p-12 text-center">

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                  !
                </div>

                <p className="mt-4 text-sm font-semibold text-red-600">
                  {error}
                </p>

              </div>

            ) : rfqs.length === 0 ? (

              <div className="p-12 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-xl text-indigo-600">
                  +
                </div>

                <p className="mt-5 text-base font-bold text-slate-900">
                  No RFQs yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Create your first RFQ to start receiving competitive quotes.
                </p>

                <Link
                  href="/buyer/rfqs/create"
                  className="mt-5 inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  Create your first RFQ
                </Link>

              </div>

            ) : (

              <div className="divide-y divide-slate-100">

                {rfqs.slice(0, 4).map((rfq) => (

                  <Link
                    key={rfq.id}
                    href={`/buyer/rfqs/${rfq.id}`}
                    className="group block p-5 transition hover:bg-slate-50/80 sm:p-6"
                  >

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                      {/* LEFT */}

                      <div className="min-w-0">

                        <div className="flex flex-wrap items-center gap-2.5">

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                              rfq.status === "OPEN"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                rfq.status === "OPEN"
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />

                            {rfq.status === "OPEN"
                              ? "Open"
                              : "Closed"}
                          </span>

                          <span className="text-xs font-medium text-slate-400">
                            RFQ #{String(rfq.id).padStart(4, "0")}
                          </span>

                        </div>

                        <h4 className="mt-3 truncate text-base font-bold text-slate-950 transition group-hover:text-indigo-600 sm:text-lg">
                          {rfq.product}
                        </h4>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">

                          <span>
                            {rfq.quantity.toLocaleString("en-IN")} units
                          </span>

                          <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />

                          <span>
                            {rfq.location}
                          </span>

                        </div>

                      </div>

                      {/* RIGHT */}

                      <div className="flex shrink-0 items-center justify-between gap-6 sm:justify-end">

                        <div className="text-left sm:text-right">

                          <div className="flex items-center gap-2 sm:justify-end">

                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M8 10h8M8 14h5"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z"
                                />
                              </svg>
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {rfq._count.quotations}
                              </p>

                              <p className="text-xs text-slate-400">
                                {rfq._count.quotations === 1
                                  ? "quotation"
                                  : "quotations"}
                              </p>
                            </div>

                          </div>

                        </div>

                        <div className="text-left sm:text-right">

                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Deadline
                          </p>

                          <p
                            className={`mt-1 text-sm font-bold ${
                              rfq.status === "OPEN" && isClosingSoon(rfq.deadline)
                                ? "text-amber-600"
                                : "text-slate-700"
                            }`}
                          >
                            {formatDeadline(rfq.deadline)}
                          </p>

                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition group-hover:border-indigo-200 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                          →
                        </div>

                      </div>

                    </div>

                  </Link>

                ))}

              </div>

            )}

          </div>

        </section>

        {/* =========================
            FOOTER SPACE
        ========================= */}

        <div className="h-8" />

      </div>
    </main>
  );
}