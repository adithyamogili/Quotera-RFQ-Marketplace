"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CreateRFQPage() {
  const router = useRouter();

  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [deadline, setDeadline] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const token = localStorage.getItem("quotera_token");

      if (!token) {
        setError("Please log in to create an RFQ.");
        return;
      }

      const response = await fetch(`${API_URL}/api/rfqs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product: productName,
          description,
          quantity: Number(quantity),
          location,
          deadline,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create RFQ");
      }

      router.push(`/buyer/rfqs/${data.rfq.id}`);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating the RFQ."
      );
    } finally {
      setIsLoading(false);
    }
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

          <div className="flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span className="text-xs font-semibold text-indigo-700">
              Buyer
            </span>
          </div>
        </div>
      </nav>

      {/* Page */}
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Back */}
        <Link
          href="/buyer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <span className="text-base">←</span>
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mt-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            New procurement request
          </div>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Create an RFQ
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-[15px]">
            Tell suppliers exactly what you need, when you need it, and where
            it should be delivered.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100 text-sm font-bold text-red-600">
              !
            </div>

            <div>
              <p className="text-sm font-semibold text-red-800">
                Unable to create RFQ
              </p>

              <p className="mt-0.5 text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-7 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]"
        >
          {/* Form Header */}
          <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-indigo-50/40 px-6 py-6 sm:px-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 3.5h7.5L19.5 8v12A2.5 2.5 0 0 1 17 22.5H7A2.5 2.5 0 0 1 4.5 20V6A2.5 2.5 0 0 1 7 3.5Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.5 3.5V8h5M8 12h8M8 15.5h5"
                  />
                </svg>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-950">
                  RFQ details
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Provide enough information for suppliers to prepare accurate
                  quotations.
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 py-7 sm:px-8 sm:py-8">
            <div className="space-y-7">
              {/* Product Name */}
              <div>
                <label
                  htmlFor="productName"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Product or service name
                  <span className="ml-1 text-indigo-500">*</span>
                </label>

                <input
                  id="productName"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Industrial Steel Pipes"
                  required
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Use a clear name that suppliers can quickly understand.
                </p>
              </div>

              {/* Description */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="description"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Requirement description
                    <span className="ml-1 text-indigo-500">*</span>
                  </label>

                  <span className="hidden text-xs text-slate-400 sm:block">
                    Be specific
                  </span>
                </div>

                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your requirements, specifications, quality standards, materials, dimensions, or other important details..."
                  required
                  rows={6}
                  disabled={isLoading}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-6 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Detailed requirements help suppliers provide more accurate
                  quotes.
                </p>
              </div>

              {/* Quantity + Location */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-2 block text-sm font-semibold text-slate-800"
                  >
                    Quantity
                    <span className="ml-1 text-indigo-500">*</span>
                  </label>

                  <div className="relative">
                    <input
                      id="quantity"
                      type="number"
                      min="1"
                      step="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 500"
                      required
                      disabled={isLoading}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-20 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                    />

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      units
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 block text-sm font-semibold text-slate-800"
                  >
                    Delivery location
                    <span className="ml-1 text-indigo-500">*</span>
                  </label>

                  <div className="relative">
                    <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-4 w-4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M20 10.5c0 5.5-8 10-8 10s-8-4.5-8-10a8 8 0 1 1 16 0Z"
                        />
                        <circle cx="12" cy="10.5" r="2.5" />
                      </svg>
                    </div>

                    <input
                      id="location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Hyderabad, India"
                      required
                      disabled={isLoading}
                      className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                    />
                  </div>
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label
                  htmlFor="deadline"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  RFQ deadline
                  <span className="ml-1 text-indigo-500">*</span>
                </label>

                <div className="relative">
                  <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect
                        x="3.5"
                        y="5"
                        width="17"
                        height="16"
                        rx="2.5"
                      />
                      <path
                        strokeLinecap="round"
                        d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17"
                      />
                    </svg>
                  </div>

                  <input
                    id="deadline"
                    type="date"
                    value={deadline}
                    min={today}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                    disabled={isLoading}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pl-11 text-sm text-slate-900 shadow-sm outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                  />
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.5M12 16.5h.01"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m10.3 4.6-7 12.1a2 2 0 0 0 1.7 3h14a2 2 0 0 0 1.7-3l-7-12.1a2 2 0 0 0-3.4 0Z"
                    />
                  </svg>

                  <p className="text-xs leading-5 text-amber-700">
                    Suppliers will be able to submit quotations until this
                    deadline.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <Link
                href="/buyer"
                className={`rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 ${
                  isLoading ? "pointer-events-none opacity-50" : ""
                }`}
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating RFQ...
                  </>
                ) : (
                  <>
                    Create RFQ
                    <span className="text-base">→</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Bottom Note */}
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-3.5 w-3.5"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3.5 5.5 6v5.5c0 4.2 2.7 7.7 6.5 9 3.8-1.3 6.5-4.8 6.5-9V6L12 3.5Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m9.5 12 1.7 1.7 3.5-3.7"
            />
          </svg>

          Your RFQ will be securely stored in Quotera.
        </div>
      </div>
    </main>
  );
}