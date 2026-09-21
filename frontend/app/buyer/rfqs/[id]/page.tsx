"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type RFQ = {
  id: number;
  buyerId: number;
  product: string;
  description: string;
  quantity: number;
  location: string;
  deadline: string;
  status: "OPEN" | "CLOSED";
  createdAt: string;
  updatedAt: string;
};

type Quotation = {
  id: number;
  rfqId: number;
  supplierId: number;
  price: number;
  deliveryTime: number;
  message: string | null;
  createdAt: string;
  supplier: {
    id: number;
    name: string;
    email: string;
  };
};

export default function RFQDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [rfq, setRFQ] = useState<RFQ | null>(null);
  const [quotations, setQuotations] = useState<Quotation[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRFQDetails = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("Please log in to view this RFQ.");
          return;
        }

        const rfqResponse = await fetch(
          `${API_URL}/api/rfqs/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const rfqData = await rfqResponse.json();

        if (!rfqResponse.ok) {
          throw new Error(
            rfqData.message || "Failed to load RFQ"
          );
        }

        setRFQ(rfqData.rfq);

        const quotationResponse = await fetch(
          `${API_URL}/api/rfqs/${id}/quotations`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const quotationData = await quotationResponse.json();

        if (!quotationResponse.ok) {
          throw new Error(
            quotationData.message ||
              "Failed to load quotations"
          );
        }

        setQuotations(quotationData.quotations);
      } catch (error) {
        console.error(error);

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading the RFQ."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadRFQDetails();
  }, [id]);

  /* =========================
     HELPERS
  ========================= */

  const formatDeadline = (deadline: string) => {
    return new Date(deadline).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatSubmittedDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  /* =========================
     LOGOUT
  ========================= */

  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");

    router.push("/login");
  };

  /* =========================
     DELETE RFQ
  ========================= */

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this RFQ? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setIsDeleting(true);

    try {
      const token = localStorage.getItem("quotera_token");

      if (!token) {
        setError("Please log in to delete this RFQ.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/rfqs/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete RFQ"
        );
      }

      router.push("/buyer/rfqs");
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the RFQ."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  /* =========================
     LOADING
  ========================= */

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F6F7FB] px-6">
        <div className="text-center">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-lg font-extrabold text-white shadow-lg shadow-indigo-200">
            Q
          </div>

          <div className="mx-auto mt-6 h-8 w-8 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-sm font-semibold text-slate-600">
            Loading RFQ...
          </p>

        </div>
      </main>
    );
  }

  /* =========================
     ERROR
  ========================= */

  if (error || !rfq) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F6F7FB] px-6">

        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/50">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-lg font-extrabold text-white shadow-lg shadow-indigo-200">
            Q
          </div>

          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-950">
            RFQ not found
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error ||
              "The RFQ you are looking for does not exist."}
          </p>

          <Link
            href="/buyer/rfqs"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            ← Back to My RFQs
          </Link>

        </div>
      </main>
    );
  }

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

            <h1 className="text-lg font-bold tracking-tight text-slate-950">
              Quotera
            </h1>
          </Link>

          <div className="flex items-center gap-2 sm:gap-5">

            <Link
              href="/buyer"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950 sm:block"
            >
              Dashboard
            </Link>

            <Link
              href="/buyer/rfqs"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950 sm:block"
            >
              My RFQs
            </Link>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                B
              </span>

              <span className="text-sm font-semibold text-slate-600">
                Buyer
              </span>
            </div>

            <button
              type="button"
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

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10">

        <Link
          href="/buyer/rfqs"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <span className="transition-transform group-hover:-translate-x-1">
            ←
          </span>

          Back to My RFQs
        </Link>

        {/* =========================
            RFQ HERO
        ========================= */}

        <section className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#172554] to-[#312E81] p-6 shadow-xl shadow-indigo-100 sm:p-9">

          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative">

            <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-start">

              <div className="max-w-3xl">

                <div className="flex flex-wrap items-center gap-3">

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                      rfq.status === "OPEN"
                        ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/20"
                        : "bg-white/10 text-slate-300 ring-1 ring-white/10"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        rfq.status === "OPEN"
                          ? "bg-emerald-400"
                          : "bg-slate-400"
                      }`}
                    />

                    {rfq.status === "OPEN"
                      ? "Open"
                      : "Closed"}
                  </span>

                  <span className="text-xs font-semibold text-slate-400">
                    RFQ #{String(rfq.id).padStart(4, "0")}
                  </span>

                </div>

                <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {rfq.product}
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                  {rfq.description}
                </p>

              </div>

              {/* Actions */}

              <div className="flex shrink-0 flex-wrap gap-2">

                <Link
                  href={`/buyer/rfqs/${id}/edit`}
                  className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  Manage RFQ
                </Link>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-2.5 text-sm font-bold text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting
                    ? "Deleting..."
                    : "Delete"}
                </button>

              </div>

            </div>

            {/* RFQ stats */}

            <div className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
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
                        d="M4 7h16M4 12h16M4 17h10"
                      />
                    </svg>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Quantity
                    </p>

                    <p className="mt-1 text-sm font-bold text-white">
                      {rfq.quantity.toLocaleString("en-IN")} units
                    </p>
                  </div>

                </div>

              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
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
                        d="M12 21s7-5.4 7-12a7 7 0 1 0-14 0c0 6.6 7 12 7 12Z"
                      />

                      <circle
                        cx="12"
                        cy="9"
                        r="2"
                      />
                    </svg>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Delivery location
                    </p>

                    <p className="mt-1 truncate text-sm font-bold text-white">
                      {rfq.location}
                    </p>
                  </div>

                </div>

              </div>

              <div className="rounded-2xl border border-amber-400/10 bg-amber-400/5 p-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                    <svg
                      className="h-4 w-4"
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

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Deadline
                    </p>

                    <p className="mt-1 text-sm font-bold text-amber-200">
                      {formatDeadline(rfq.deadline)}
                    </p>
                  </div>

                </div>

              </div>

            </div>

          </div>
        </section>

        {/* =========================
            ERROR
        ========================= */}

        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">
              !
            </span>

            <p className="font-medium">
              {error}
            </p>

          </div>
        )}

        {/* =========================
            REQUIREMENT DETAILS
        ========================= */}

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

          <div className="flex items-start gap-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">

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
                  d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
                />

                <path
                  strokeLinecap="round"
                  d="M8 9h8M8 13h8M8 17h5"
                />
              </svg>

            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-950">
                Requirement details
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                The complete requirement shared with suppliers.
              </p>
            </div>

          </div>

          <div className="mt-7 rounded-2xl bg-slate-50 p-5 sm:p-6">

            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {rfq.description}
            </p>

          </div>

        </section>

        {/* =========================
            QUOTATIONS
        ========================= */}

        <section className="mt-8">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

            <div>

              <div className="flex items-center gap-3">

                <h3 className="text-2xl font-bold tracking-tight text-slate-950">
                  Supplier Quotations
                </h3>

                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                  {quotations.length}
                </span>

              </div>

              <p className="mt-1.5 text-sm text-slate-500">
                Compare the offers received for this RFQ.
              </p>

            </div>

            {quotations.length > 0 && (
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {quotations.length === 1
                  ? "1 quotation received"
                  : `${quotations.length} quotations received`}
              </p>
            )}

          </div>

          {/* No quotations */}

          {quotations.length === 0 && (
            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex flex-col items-center px-6 py-14 text-center">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-600">

                  <svg
                    className="h-7 w-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 7h16M4 12h16M4 17h10"
                    />
                  </svg>

                </div>

                <h4 className="mt-5 text-lg font-bold text-slate-950">
                  No quotations yet
                </h4>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Supplier quotations will appear here once suppliers
                  submit their offers for this RFQ.
                </p>

                {rfq.status === "OPEN" && (
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    RFQ is currently open
                  </div>
                )}

              </div>

            </div>
          )}

          {/* Quotations list */}

          {quotations.length > 0 && (
            <div className="mt-5 grid gap-4">

              {quotations.map((quotation, index) => (

                <article
                  key={quotation.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/40"
                >

                  {/* Top accent */}

                  <div
                    className={`h-1 ${
                      index === 0
                        ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-500"
                        : "bg-slate-100"
                    }`}
                  />

                  <div className="p-5 sm:p-6">

                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">

                      {/* Supplier */}

                      <div className="flex items-start gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 text-sm font-extrabold text-indigo-700">
                          {quotation.supplier.name
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>

                          <div className="flex flex-wrap items-center gap-2">

                            <h4 className="text-base font-bold text-slate-950">
                              {quotation.supplier.name}
                            </h4>

                            {index === 0 && (
                              <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                                Latest
                              </span>
                            )}

                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {quotation.supplier.email}
                          </p>

                          <p className="mt-2 text-xs font-medium text-slate-400">
                            Submitted{" "}
                            {formatSubmittedDate(
                              quotation.createdAt
                            )}
                          </p>

                        </div>

                      </div>

                      {/* Price + delivery */}

                      <div className="flex gap-6 lg:text-right">

                        <div>

                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Quoted price
                          </p>

                          <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">
                            {formatPrice(quotation.price)}
                          </p>

                        </div>

                        <div className="border-l border-slate-200 pl-6">

                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Delivery
                          </p>

                          <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">
                            {quotation.deliveryTime}
                            <span className="ml-1 text-xs font-semibold text-slate-400">
                              days
                            </span>
                          </p>

                        </div>

                      </div>

                    </div>

                    {/* Message */}

                    {quotation.message && (
                      <div className="mt-6 rounded-xl bg-slate-50 p-4">

                        <div className="flex gap-3">

                          <div className="mt-0.5 text-indigo-500">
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
                                d="M7 8h10M7 12h7M5 19l-1 2 3-1.5A8 8 0 1 0 5 19Z"
                              />
                            </svg>
                          </div>

                          <div>

                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Supplier message
                            </p>

                            <p className="mt-1.5 text-sm leading-6 text-slate-600">
                              {quotation.message}
                            </p>

                          </div>

                        </div>

                      </div>
                    )}

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>

        <div className="h-10" />

      </div>
    </main>
  );
}