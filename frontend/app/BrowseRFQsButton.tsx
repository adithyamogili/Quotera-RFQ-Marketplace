
"use client";

import { useRouter } from "next/navigation";

type BrowseRFQsButtonProps = {
  className?: string;
};

export default function BrowseRFQsButton({
  className,
}: BrowseRFQsButtonProps) {
  const router = useRouter();

  const handleBrowse = () => {
    const token = localStorage.getItem("quotera_token");
    const storedUser = localStorage.getItem("quotera_user");

    if (!token || !storedUser) {
      router.push("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role === "SUPPLIER") {
        router.push("/supplier");
      } else if (user.role === "BUYER") {
        router.push("/buyer");
      } else {
        router.push("/login");
      }
    } catch {
      localStorage.removeItem("quotera_token");
      localStorage.removeItem("quotera_user");
      router.push("/login");
    }
  };

  return (
    <button
      type="button"
      onClick={handleBrowse}
      className={
        className ??
        "inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-7 py-3.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:-translate-y-0.5 hover:border-gray-300 hover:bg-gray-50"
      }
    >
      Browse RFQs
    </button>
  );
}
