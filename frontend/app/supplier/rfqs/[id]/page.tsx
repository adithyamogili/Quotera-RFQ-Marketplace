"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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

export default function SupplierRFQDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [rfq, setRFQ] = useState<RFQ | null>(null);
  const [price, setPrice] = useState("");
  const [delivery, setDelivery] = useState("");
  const [message, setMessage] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadRFQ = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("Please log in to view this RFQ.");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/supplier/rfqs/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load RFQ");
        }

        setRFQ(data.rfq);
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

    loadRFQ();
  }, [id]);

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
     LOGOUT
  ========================= */

  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");

    router.push("/login");
  };

  /* =========================
     SUBMIT QUOTATION
  ========================= */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("quotera_token");

      if (!token) {
        throw new Error("Please log in to submit a quotation.");
      }

      const response = await fetch(
        `${API_URL}/api/rfqs/${id}/quotations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            price: Number(price),
            deliveryTime: Number(delivery),
            message,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Failed to submit quotation (${response.status})`
        );
      }

      setSuccess("Quotation submitted successfully.");

      setPrice("");
      setDelivery("");
      setMessage("");

      setTimeout(() => {
        router.push("/supplier/quotations");
      }, 1000);
    } catch (error) {
      console.error("Quotation submission error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting the quotation."
      );
    } finally {
      setIsSubmitting(false);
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
     ERROR / NOT FOUND
  ========================= */

  if (error && !rfq) {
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
            {error}
          </p>

          <Link
            href="/supplier"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            ← Back to Browse RFQs
          </Link>

        </div>
      </main>
    );
  }

  if (!rfq) {
    return null;
  }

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
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950 sm:block"
            >
              Browse RFQs
            </Link>

            <Link
              href="/supplier/quotations"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950 sm:block"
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

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10">

        {/* Back */}

        <Link
          href="/supplier"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <span className="transition-transform group-hover:-translate-x-1">
            ←
          </span>

          Back to Browse RFQs
        </Link>

        {/* =========================
            RFQ HEADER
        ========================= */}

        <section className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#172554] to-[#312E81] p-6 shadow-xl shadow-indigo-100 sm:p-9">

          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative">

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">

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

                    {rfq.status === "OPEN" ? "Open" : "Closed"}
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

              {/* Buyer */}

              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-md">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20 text-sm font-bold text-violet-200">
                  {rfq.buyer.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Posted by
                  </p>

                  <p className="mt-0.5 text-sm font-bold text-white">
                    {rfq.buyer.name}
                  </p>
                </div>

              </div>

            </div>

            {/* Key information */}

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
            CONTENT
        ========================= */}

        <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_400px]">

          {/* =========================
              REQUIREMENT
          ========================= */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">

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
                  Review the buyer&apos;s complete requirement before
                  submitting your quotation.
                </p>
              </div>

            </div>

            <div className="mt-7 rounded-2xl bg-slate-50 p-5 sm:p-6">

              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {rfq.description}
              </p>

            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              <div className="rounded-xl border border-slate-200 p-4">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Quantity required
                </p>

                <p className="mt-2 text-lg font-bold text-slate-950">
                  {rfq.quantity.toLocaleString("en-IN")} units
                </p>

              </div>

              <div className="rounded-xl border border-slate-200 p-4">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  Delivery location
                </p>

                <p className="mt-2 text-lg font-bold text-slate-950">
                  {rfq.location}
                </p>

              </div>

            </div>

          </section>

          {/* =========================
              QUOTATION FORM
          ========================= */}

          {rfq.status === "OPEN" ? (

            <section className="lg:sticky lg:top-24 lg:self-start">

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-indigo-100/40">

                {/* Form header */}

                <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 p-6">

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
                      ₹
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white">
                        Submit Quotation
                      </h3>

                      <p className="mt-0.5 text-xs text-indigo-100">
                        Make your offer to the buyer
                      </p>
                    </div>

                  </div>

                </div>

                <form
                  onSubmit={handleSubmit}
                  className="p-6"
                >

                  {/* Price */}

                  <div>

                    <label
                      htmlFor="price"
                      className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500"
                    >
                      Quoted price
                    </label>

                    <div className="relative">

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                        ₹
                      </span>

                      <input
                        id="price"
                        type="number"
                        min="1"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Enter your quoted price"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-9 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                      />

                    </div>

                  </div>

                  {/* Delivery */}

                  <div className="mt-5">

                    <label
                      htmlFor="delivery"
                      className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500"
                    >
                      Estimated delivery time
                    </label>

                    <div className="relative">

                      <input
                        id="delivery"
                        type="number"
                        min="1"
                        value={delivery}
                        onChange={(e) => setDelivery(e.target.value)}
                        placeholder="e.g. 10"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-16 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                      />

                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        days
                      </span>

                    </div>

                  </div>

                  {/* Message */}

                  <div className="mt-5">

                    <label
                      htmlFor="message"
                      className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500"
                    >
                      Message / Notes
                    </label>

                    <textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Add relevant information about your quotation..."
                      rows={5}
                      required
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                    />

                  </div>

                  {/* Error */}

                  {error && (
                    <div className="mt-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">

                      <span className="font-bold">
                        !
                      </span>

                      <span>
                        {error}
                      </span>

                    </div>
                  )}

                  {/* Success */}

                  {success && (
                    <div className="mt-5 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700">

                      <span className="font-bold">
                        ✓
                      </span>

                      <span>
                        {success}
                      </span>

                    </div>
                  )}

                  {/* Actions */}

                  <div className="mt-6 space-y-3">

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          Submit Quotation
                          <span className="transition-transform group-hover:translate-x-1">
                            →
                          </span>
                        </>
                      )}
                    </button>

                    <Link
                      href="/supplier"
                      className="block rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
                    >
                      Cancel
                    </Link>

                  </div>

                  <p className="mt-5 text-center text-xs leading-5 text-slate-400">
                    Your quotation will be sent directly to the buyer for
                    review.
                  </p>

                </form>

              </div>

            </section>

          ) : (

            <section className="lg:sticky lg:top-24 lg:self-start">

              <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">

                  <svg
                    className="h-6 w-6"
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
                      r="8"
                    />
                  </svg>

                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-950">
                  This RFQ is closed
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  New quotations can no longer be submitted for this
                  request.
                </p>

                <Link
                  href="/supplier"
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  Browse other RFQs
                </Link>

              </div>

            </section>

          )}

        </div>

        <div className="h-8" />

      </div>
    </main>
  );
}