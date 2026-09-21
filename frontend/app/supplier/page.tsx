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
  buyer: {
    id: number;
    name: string;
  };
};

export default function SupplierDashboard() {
  const router = useRouter();

  const [rfqs, setRFQs] = useState<RFQ[]>([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All locations");
  const [status, setStatus] = useState("Open");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRFQs = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("Please log in to browse RFQs.");
          return;
        }

        const response = await fetch(`${API_URL}/api/rfqs`, {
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
            : "Something went wrong while loading RFQs."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadRFQs();
  }, []);

  /* =========================
     LOGOUT
  ========================= */

  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");

    router.push("/login");
  };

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

  /* =========================
     FILTER RFQS
  ========================= */

  const filteredRFQs = rfqs.filter((rfq) => {
    const matchesSearch =
      rfq.product.toLowerCase().includes(search.toLowerCase()) ||
      rfq.description.toLowerCase().includes(search.toLowerCase());

    const matchesLocation =
      location === "All locations" || rfq.location === location;

    const matchesStatus =
      status === "All" ||
      (status === "Open" && rfq.status === "OPEN") ||
      (status === "Closed" && rfq.status === "CLOSED");

    return matchesSearch && matchesLocation && matchesStatus;
  });

  const openRFQs = rfqs.filter((rfq) => rfq.status === "OPEN").length;

  return (
    <main className="min-h-screen bg-[#F6F7FB] text-[#0B1220]">

      {/* =========================
          NAVBAR
      ========================= */}

      <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">

          <Link
            href="/supplier"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-sm font-extrabold text-white shadow-lg shadow-indigo-200">
              Q
            </div>

            <h1 className="text-lg font-bold tracking-tight text-slate-950">
              Quotera
            </h1>
          </Link>

          <div className="flex items-center gap-2 sm:gap-5">

            <Link
              href="/supplier"
              className="hidden rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700 sm:block"
            >
              Browse RFQs
            </Link>

            <Link
              href="/supplier/quotations"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
            >
              My Quotations
            </Link>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                S
              </span>

              <span className="text-sm font-semibold text-slate-600">
                Supplier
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
          MAIN
      ========================= */}

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10">

        {/* =========================
            HERO
        ========================= */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#172554] to-[#312E81] px-6 py-8 shadow-xl shadow-indigo-100 sm:px-9 sm:py-10">

          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">

            <div className="max-w-2xl">

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 backdrop-blur-sm">

                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                <span className="text-xs font-semibold text-indigo-100">
                  Supplier marketplace
                </span>

              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Find opportunities.
                <span className="block text-indigo-300">
                  Win more business.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Discover active buyer requirements, understand their needs,
                and submit competitive quotations directly through Quotera.
              </p>

            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">

              <div className="min-w-[125px] rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-xs font-medium text-slate-300">
                  Available RFQs
                </p>

                <p className="mt-2 text-3xl font-bold text-white">
                  {isLoading ? "—" : openRFQs}
                </p>

                <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Currently open
                </div>
              </div>

              <div className="min-w-[125px] rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-xs font-medium text-slate-300">
                  Results
                </p>

                <p className="mt-2 text-3xl font-bold text-white">
                  {isLoading ? "—" : filteredRFQs.length}
                </p>

                <p className="mt-2 text-xs font-medium text-indigo-200">
                  Matching your filters
                </p>
              </div>

            </div>

          </div>
        </section>

        {/* =========================
            SEARCH + FILTERS
        ========================= */}

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">

            <div>
              <h3 className="text-base font-bold text-slate-950">
                Find RFQs
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Search buyer requirements and narrow down opportunities.
              </p>
            </div>

            {(search || location !== "All locations" || status !== "Open") && (
              <button
                onClick={() => {
                  setSearch("");
                  setLocation("All locations");
                  setStatus("Open");
                }}
                className="text-left text-sm font-semibold text-indigo-600 hover:text-indigo-700 sm:text-right"
              >
                Reset filters
              </button>
            )}

          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_220px_170px]">

            {/* Search */}

            <div>

              <label
                htmlFor="search"
                className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500"
              >
                Search
              </label>

              <div className="relative">

                <svg
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <circle
                    cx="11"
                    cy="11"
                    r="7"
                  />
                  <path
                    strokeLinecap="round"
                    d="m20 20-4-4"
                  />
                </svg>

                <input
                  id="search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product, service, or requirement..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

              </div>
            </div>

            {/* Location */}

            <div>

              <label
                htmlFor="location"
                className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500"
              >
                Location
              </label>

              <div className="relative">

                <select
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-10 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                >
                  <option>All locations</option>
                  <option>Hyderabad, India</option>
                  <option>Bengaluru, India</option>
                </select>

                <svg
                  className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>

              </div>

            </div>

            {/* Status */}

            <div>

              <label
                htmlFor="status"
                className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500"
              >
                Status
              </label>

              <div className="relative">

                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-10 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                >
                  <option>Open</option>
                  <option>All</option>
                  <option>Closed</option>
                </select>

                <svg
                  className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>

              </div>

            </div>

          </div>
        </section>

        {/* =========================
            RESULTS HEADER
        ========================= */}

        <section className="mt-9">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

            <div>

              <div className="flex items-center gap-3">

                <h3 className="text-xl font-bold tracking-tight text-slate-950">
                  Available RFQs
                </h3>

                {!isLoading && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                    {filteredRFQs.length}
                  </span>
                )}

              </div>

              <p className="mt-1 text-sm text-slate-500">
                Buyer requirements currently available for quotation.
              </p>

            </div>

            {!isLoading && !error && filteredRFQs.length > 0 && (
              <p className="text-sm font-medium text-slate-400">
                Showing{" "}
                <span className="font-bold text-slate-600">
                  {filteredRFQs.length}
                </span>{" "}
                opportunities
              </p>
            )}

          </div>

          {/* =========================
              LOADING
          ========================= */}

          {isLoading && (

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />

              <p className="mt-5 text-sm font-semibold text-slate-600">
                Loading available RFQs...
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Fetching the latest buyer requirements.
              </p>

            </div>

          )}

          {/* =========================
              ERROR
          ========================= */}

          {!isLoading && error && (

            <div className="mt-5 rounded-2xl border border-red-200 bg-white p-10 text-center shadow-sm">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">

                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v4m0 4h.01"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                  />
                </svg>

              </div>

              <p className="mt-4 text-sm font-bold text-red-700">
                {error}
              </p>

            </div>

          )}

          {/* =========================
              EMPTY
          ========================= */}

          {!isLoading &&
            !error &&
            filteredRFQs.length === 0 && (

              <div className="mt-5 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">

                  <svg
                    className="h-7 w-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                    />
                    <path
                      strokeLinecap="round"
                      d="m20 20-4-4"
                    />
                  </svg>

                </div>

                <h4 className="mt-5 text-base font-bold text-slate-950">
                  No RFQs found
                </h4>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Try changing your search or filter options to discover
                  more opportunities.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setLocation("All locations");
                    setStatus("Open");
                  }}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  Clear filters
                </button>

              </div>
            )}

          {/* =========================
              RFQ CARDS
          ========================= */}

          {!isLoading &&
            !error &&
            filteredRFQs.length > 0 && (

              <div className="mt-5 grid gap-5 lg:grid-cols-2">

                {filteredRFQs.map((rfq) => (

                  <Link
                    key={rfq.id}
                    href={`/supplier/rfqs/${rfq.id}`}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/60"
                  >

                    {/* Hover accent */}

                    <div className="absolute left-0 top-0 h-1 w-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-500 transition-all duration-300 group-hover:w-full" />

                    {/* Card header */}

                    <div className="flex items-start justify-between gap-4">

                      <div className="min-w-0">

                        <div className="flex flex-wrap items-center gap-2.5">

                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            RFQ #{String(rfq.id).padStart(4, "0")}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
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

                        </div>

                        <h4 className="mt-3 text-lg font-bold text-slate-950 transition group-hover:text-indigo-600">
                          {rfq.product}
                        </h4>

                      </div>

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition group-hover:border-indigo-200 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                        →
                      </div>

                    </div>

                    {/* Description */}

                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500">
                      {rfq.description}
                    </p>

                    {/* Buyer */}

                    <div className="mt-5 flex items-center gap-2">

                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                        {rfq.buyer.name.charAt(0).toUpperCase()}
                      </div>

                      <div>

                        <p className="text-xs font-medium text-slate-400">
                          Posted by
                        </p>

                        <p className="text-sm font-semibold text-slate-700">
                          {rfq.buyer.name}
                        </p>

                      </div>

                    </div>

                    {/* Details */}

                    <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">

                      {/* Quantity */}

                      <div className="rounded-xl bg-slate-50 p-3">

                        <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">

                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M4 7h16M4 12h16M4 17h10"
                            />
                          </svg>

                        </div>

                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          Quantity
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-800">
                          {rfq.quantity.toLocaleString("en-IN")}
                        </p>

                      </div>

                      {/* Location */}

                      <div className="rounded-xl bg-slate-50 p-3">

                        <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">

                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 21s7-5.4 7-12a7 7 0 1 0-14 0c0 6.6 7 12 7 12Z"
                            />

                            <circle
                              cx="12"
                              cy="9"
                              r="2"
                            />
                          </svg>

                        </div>

                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          Location
                        </p>

                        <p className="mt-1 truncate text-sm font-bold text-slate-800">
                          {rfq.location}
                        </p>

                      </div>

                      {/* Deadline */}

                      <div
                        className={`rounded-xl p-3 ${
                          rfq.status === "OPEN"
                            ? "bg-amber-50"
                            : "bg-slate-50"
                        }`}
                      >

                        <div
                          className={`mb-2 flex h-7 w-7 items-center justify-center rounded-lg ${
                            rfq.status === "OPEN"
                              ? "bg-amber-100 text-amber-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >

                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              cx="12"
                              cy="12"
                              r="8"
                            />

                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 8v4l2.5 1.5"
                            />
                          </svg>

                        </div>

                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          Deadline
                        </p>

                        <p
                          className={`mt-1 text-sm font-bold ${
                            rfq.status === "OPEN"
                              ? "text-amber-700"
                              : "text-slate-700"
                          }`}
                        >
                          {formatDeadline(rfq.deadline)}
                        </p>

                      </div>

                    </div>

                    {/* Bottom CTA */}

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                      <span className="text-xs font-medium text-slate-400">
                        View complete requirement
                      </span>

                      <span className="text-sm font-bold text-indigo-600 transition group-hover:translate-x-1">
                        View RFQ →
                      </span>

                    </div>

                  </Link>

                ))}

              </div>
            )}

        </section>

        <div className="h-8" />

      </div>
    </main>
  );
}