"use client";

import type { FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Field, SelectField } from "@/components/ui";

function getVisiblePages(totalPages: number, currentPage: number) {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, start + 4);
  const normalizedStart = Math.max(1, end - 4);
  return Array.from({ length: end - normalizedStart + 1 }, (_, i) => normalizedStart + i);
}

type Option = { value: string; label: string };

export function FormationsEmployesToolbar({
  services,
  filters,
  page,
  pageSize,
  totalPages,
  totalItems,
  currentCount,
}: {
  services: Option[];
  filters: { search: string; serviceId: string };
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  currentCount: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const nav = (params: URLSearchParams) => {
    const q = params.toString();
    router.push(q ? `${pathname}?${q}` : pathname);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams(searchParams.toString());

    const search = fd.get("search")?.toString() ?? "";
    const serviceId = fd.get("serviceId")?.toString() ?? "";

    search ? params.set("search", search) : params.delete("search");
    serviceId ? params.set("serviceId", serviceId) : params.delete("serviceId");
    params.set("page", "1");
    nav(params);
  };

  const handleReset = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("serviceId");
    params.set("page", "1");
    nav(params);
  };

  const handlePage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(p));
    nav(params);
  };

  const handlePageSize = (s: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("pageSize", s);
    params.set("page", "1");
    nav(params);
  };

  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = totalItems === 0 ? 0 : from + currentCount - 1;
  const visiblePages = getVisiblePages(totalPages, page);

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Field
          label="Rechercher un employe"
          name="search"
          placeholder="Prenom ou nom..."
          defaultValue={filters.search}
        />
        <SelectField
          label="Filtrer par service"
          name="serviceId"
          options={services}
          defaultValue={filters.serviceId}
        />
        <div className="flex items-end gap-3">
          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center rounded-md bg-[color:var(--brand-green)] px-5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Appliquer
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-12 items-center justify-center rounded-md border border-[color:var(--stroke)] px-5 text-sm font-semibold text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)]"
          >
            Reinitialiser
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-4 border-t border-[color:var(--stroke)] pt-4 xl:flex-row xl:items-center xl:justify-between">
        <p className="text-sm text-[color:var(--foreground-muted)]">
          {totalItems} formation{totalItems > 1 ? "s" : ""} — affichage {from}-{to}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex items-center gap-2 text-sm text-[color:var(--foreground-muted)]">
            <span>Lignes</span>
            <select
              value={String(pageSize)}
              onChange={(e) => handlePageSize(e.target.value)}
              className="h-10 rounded-md border border-[color:var(--stroke)] bg-white px-3 text-sm outline-none focus:border-[color:var(--brand-gold)]"
            >
              {[5, 10, 20, 50].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePage(Math.max(page - 1, 1))}
              disabled={page <= 1}
              className="inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium transition hover:bg-[color:var(--surface-2)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Prec
            </button>
            {visiblePages.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handlePage(n)}
                className={`inline-flex h-10 min-w-10 items-center justify-center rounded-md border px-3 text-sm font-medium transition ${
                  n === page
                    ? "border-[color:var(--brand-green)] bg-[color:var(--brand-green)] text-white"
                    : "border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handlePage(Math.min(page + 1, totalPages))}
              disabled={page >= totalPages}
              className="inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium transition hover:bg-[color:var(--surface-2)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Suiv
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
