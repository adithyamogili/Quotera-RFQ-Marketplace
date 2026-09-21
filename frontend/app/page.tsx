import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F6F7FB] text-[#0B1220]">
      {/* Navigation */}
      <nav className="border-b border-gray-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
              Q
            </div>

            <span className="text-xl font-bold tracking-tight text-[#0B1220]">
              Quotera
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-7">
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-gray-600 transition hover:text-[#4F46E5] sm:block"
            >
              How it works
            </a>

            <Link
              href="/login"
              className="text-sm font-semibold text-gray-700 transition hover:text-[#4F46E5]"
            >
              Login
            </Link>

            <Link
              href="/signup"
              className="rounded-xl bg-[#0B1220] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#182238] sm:px-5"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-20 sm:pt-24 lg:pb-24 lg:pt-28">
        {/* Background decoration */}
        <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-32 h-[300px] w-[500px] -translate-x-1/2 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            {/* Eyebrow */}
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Smarter B2B sourcing
            </div>

            {/* Heading */}
            <h1 className="text-5xl font-bold tracking-[-0.04em] text-[#0B1220] sm:text-6xl lg:text-7xl">
              Turn requirements into
              <span className="block bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#7C3AED] bg-clip-text text-transparent">
                competitive quotes.
              </span>
            </h1>

            {/* Description */}
            <p className="mt-7 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
              Create requests for quotation, connect with suppliers, and
              compare competitive bids — all through one streamlined
              procurement workspace.
            </p>

            {/* Buttons */}
            <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/login"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/25"
              >
                Create an RFQ
                <span className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>

              <Link
                href="/supplier"
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-7 py-3.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:-translate-y-0.5 hover:border-gray-300 hover:bg-gray-50"
              >
                Browse RFQs
              </Link>
            </div>
          </div>

          {/* Product Preview */}
          <div className="mx-auto mt-20 max-w-5xl">
            <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-2xl shadow-gray-300/30">
              {/* Fake browser header */}
              <div className="flex items-center justify-between border-b border-gray-100 bg-[#FBFBFC] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                </div>

                <div className="hidden rounded-lg border border-gray-200 bg-white px-20 py-1.5 text-[10px] text-gray-400 sm:block">
                  app.quotera.com
                </div>

                <div className="w-12" />
              </div>

              <div className="p-5 sm:p-8">
                {/* Preview heading */}
                <div className="flex flex-col gap-5 border-b border-gray-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-500">
                        Active RFQ
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        Open
                      </span>
                    </div>

                    <h2 className="text-xl font-bold tracking-tight text-[#0B1220] sm:text-2xl">
                      Industrial Steel Pipes
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      RFQ #0001 · Created today
                    </p>
                  </div>

                  <div className="hidden rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-right sm:block">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-500">
                      Quotations
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-indigo-700">
                      3 received
                    </p>
                  </div>
                </div>

                {/* RFQ Details */}
                <div className="grid gap-4 py-6 sm:grid-cols-3">
                  <div className="rounded-2xl bg-[#F8F9FC] p-5">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                      #
                    </div>
                    <p className="text-xs font-medium text-gray-400">
                      Quantity
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-gray-900">
                      500 units
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8F9FC] p-5">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      ⌖
                    </div>
                    <p className="text-xs font-medium text-gray-400">
                      Delivery location
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-gray-900">
                      Hyderabad, India
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8F9FC] p-5">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                      ◷
                    </div>
                    <p className="text-xs font-medium text-gray-400">
                      Submission deadline
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-gray-900">
                      24 September 2026
                    </p>
                  </div>
                </div>

                {/* Quotation Preview */}
                <div className="rounded-2xl border border-gray-100 bg-white">
                  <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Supplier quotations
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Compare incoming offers
                      </p>
                    </div>

                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
                      3 offers
                    </span>
                  </div>

                  <div className="divide-y divide-gray-100">
                    <div className="flex items-center justify-between px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          A
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            Apex Industrial
                          </p>
                          <p className="text-xs text-gray-400">
                            Delivery in 12 days
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-bold text-gray-900">
                        ₹4,25,000
                      </p>
                    </div>

                    <div className="hidden items-center justify-between px-5 py-4 sm:flex">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                          S
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            SteelWorks India
                          </p>
                          <p className="text-xs text-gray-400">
                            Delivery in 15 days
                          </p>
                        </div>
                      </div>

                      <p className="text-sm font-bold text-gray-900">
                        ₹4,38,000
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview caption */}
            <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-gray-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              A simple workspace for modern procurement
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-gray-200 bg-white px-6 py-24 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
              How it works
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#0B1220] sm:text-4xl">
              A simpler way to manage sourcing.
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600">
              Quotera connects buyers and suppliers through a straightforward
              request and quotation workflow.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {/* Step 1 */}
            <div className="group rounded-2xl border border-gray-200 bg-[#F8F9FC] p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-xl hover:shadow-gray-200/50">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#6366F1] text-sm font-bold text-white shadow-md shadow-indigo-500/20">
                  01
                </div>

                <span className="text-3xl font-bold text-gray-200 transition group-hover:text-indigo-100">
                  →
                </span>
              </div>

              <h3 className="mt-8 text-lg font-bold text-gray-900">
                Create an RFQ
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Buyers describe what they need, including the product,
                quantity, delivery location, and deadline.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group rounded-2xl border border-gray-200 bg-[#F8F9FC] p-7 transition hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-gray-200/50">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-sm font-bold text-white shadow-md shadow-blue-500/20">
                  02
                </div>

                <span className="text-3xl font-bold text-gray-200 transition group-hover:text-blue-100">
                  →
                </span>
              </div>

              <h3 className="mt-8 text-lg font-bold text-gray-900">
                Receive quotations
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Suppliers discover relevant requirements and submit pricing,
                delivery time, and additional notes.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group rounded-2xl border border-gray-200 bg-[#F8F9FC] p-7 transition hover:-translate-y-1 hover:border-emerald-200 hover:bg-white hover:shadow-xl hover:shadow-gray-200/50">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#059669] to-[#0D9488] text-sm font-bold text-white shadow-md shadow-emerald-500/20">
                  03
                </div>

                <span className="text-3xl font-bold text-gray-200 transition group-hover:text-emerald-100">
                  ✓
                </span>
              </div>

              <h3 className="mt-8 text-lg font-bold text-gray-900">
                Compare and choose
              </h3>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Buyers review quotations received and compare supplier offers
                in one organized workspace.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#0B1220] px-7 py-12 text-center shadow-2xl shadow-gray-300/30 sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-lg font-bold text-white shadow-lg shadow-indigo-500/20">
              Q
            </div>

            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to simplify your sourcing?
            </h2>

            <p className="mt-4 text-sm leading-6 text-gray-400 sm:text-base">
              Create your first RFQ or start discovering opportunities from
              buyers.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#0B1220] transition hover:-translate-y-0.5 hover:bg-gray-100"
              >
                Create an RFQ
              </Link>

              <Link
                href="/supplier"
                className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                Browse RFQs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-[11px] font-bold text-white">
              Q
            </div>
            <span className="text-sm font-semibold text-gray-700">
              Quotera
            </span>
          </div>

          <p className="text-xs text-gray-400">
            A streamlined workspace for B2B sourcing.
          </p>
        </div>
      </footer>
    </main>
  );
};