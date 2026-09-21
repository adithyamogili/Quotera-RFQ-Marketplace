"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const today = new Date().toISOString().split("T")[0];

export default function EditRFQPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [product, setProduct] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [deadline, setDeadline] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the real RFQ from the database
  useEffect(() => {
    const loadRFQ = async () => {
      try {
        const token = localStorage.getItem("quotera_token");

        if (!token) {
          setError("Please log in to manage this RFQ.");
          return;
        }

        const response = await fetch(`${API_URL}/api/rfqs/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load RFQ");
        }

        const rfq = data.rfq;

        setProduct(rfq.product);
        setDescription(rfq.description);
        setQuantity(String(rfq.quantity));
        setLocation(rfq.location);

        setDeadline(
          new Date(rfq.deadline).toISOString().split("T")[0]
        );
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

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("quotera_token");
    localStorage.removeItem("quotera_user");

    router.push("/login");
  };

  // Save changes
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setIsSaving(true);

    try {
      const token = localStorage.getItem("quotera_token");

      if (!token) {
        setError("Please log in to update this RFQ.");
        return;
      }

      const response = await fetch(`${API_URL}/api/rfqs/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product,
          description,
          quantity: Number(quantity),
          location,
          deadline,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update RFQ"
        );
      }

      router.push(`/buyer/rfqs/${id}`);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the RFQ."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F6F7FB] px-5 py-10">
        <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 shadow-lg shadow-indigo-200">
              <span className="text-sm font-bold text-white">Q</span>
            </div>

            <div className="mx-auto mt-5 flex items-center justify-center gap-2">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
            </div>

            <p className="mt-3 text-sm font-medium text-slate-500">
              Loading RFQ...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Error state when RFQ could not be loaded
  if (error && !product) {
    return (
      <main className="min-h-screen bg-[#F6F7FB] px-5 py-10">
        <div className="mx-auto flex min-h-[80vh] max-w-lg items-center justify-center">
          <div className="w-full rounded-[24px] border border-slate-200 bg-white p-8 text-center shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-lg font-bold text-red-600">
              !
            </div>

            <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
              Unable to load RFQ
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {error}
            </p>

            <Link
              href="/buyer/rfqs"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              ← Back to My RFQs
            </Link>
          </div>
        </div>
      </main>
    );
  }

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
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Back */}
        <Link
          href={`/buyer/rfqs/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <span className="text-base">←</span>
          Back to RFQ
        </Link>

        {/* Header */}
        <div className="mt-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            RFQ #{String(id).padStart(4, "0")}
          </div>

          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Edit RFQ
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-[15px]">
                Update your procurement requirements before suppliers submit
                their quotations.
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-3 py-1.5 sm:flex">
              <span className="h-2 w-2 rounded-full bg-amber-500" />

              <span className="text-xs font-semibold text-amber-700">
                Editing request
              </span>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100 text-sm font-bold text-red-600">
              !
            </div>

            <div>
              <p className="text-sm font-semibold text-red-800">
                Unable to save changes
              </p>

              <p className="mt-0.5 text-sm text-red-600">
                {error}
              </p>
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
                    d="M12 20h9"
                  />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"
                  />
                </svg>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Update RFQ details
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Make sure your requirements are accurate before saving.
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 py-7 sm:px-8 sm:py-8">
            <div className="space-y-7">
              {/* Product */}
              <div>
                <label
                  htmlFor="product"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Product or service name
                  <span className="ml-1 text-indigo-500">*</span>
                </label>

                <input
                  id="product"
                  type="text"
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  placeholder="e.g. Industrial Steel Pipes"
                  required
                  disabled={isSaving}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                />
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
                    Keep requirements specific
                  </span>
                </div>

                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your requirements, specifications, quality standards, dimensions, or other important details..."
                  required
                  rows={6}
                  disabled={isSaving}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-6 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                />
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
                      disabled={isSaving}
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
                      disabled={isSaving}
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
                    disabled={isSaving}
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
                    Changing the deadline affects how long suppliers have to
                    submit quotations.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="hidden text-xs text-slate-400 sm:block">
                Changes will be saved to your RFQ immediately.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/buyer/rfqs/${id}`}
                  className={`rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 ${
                    isSaving ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isSaving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Save Changes
                      <span className="text-base">→</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Security / info note */}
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

          Your RFQ changes are securely saved to Quotera.
        </div>
      </div>
    </main>
  );
}