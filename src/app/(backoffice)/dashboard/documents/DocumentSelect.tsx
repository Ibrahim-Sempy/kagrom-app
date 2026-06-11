"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function DocumentSelect({
  options,
  paramKey = "enrollmentId",
  tabKey,
  label,
}: {
  options: { value: string; label: string }[];
  paramKey?: string;
  tabKey?: string;
  label?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentValue = searchParams.get(paramKey) || options[0]?.value || "";

  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-[color:var(--foreground)]">
        {label ?? "Rechercher"}
      </span>
      <select
        value={currentValue}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set(paramKey, e.target.value);
          if (tabKey) params.set("tab", tabKey);
          router.push(`?${params.toString()}`);
        }}
        className="h-12 w-full rounded-md border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 text-sm text-[color:var(--foreground)] outline-none transition focus:border-[color:var(--brand-gold)] focus:bg-white"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
