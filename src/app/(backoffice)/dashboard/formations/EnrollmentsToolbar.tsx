"use client";

import type { FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Field, SelectField } from "@/components/ui";

function getVisiblePages(totalPages: number, currentPage: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, start + 4);
  const normalizedStart = Math.max(1, end - 4);
  return Array.from({ length: end - normalizedStart + 1 }, (_, i) => normalizedStart + i);
}

export function EnrollmentsToolbar({
  sessions,
  filters,
  page,
  pageSize,
  totalPages,
  totalItems,
  currentCount,
}: {
  sessions: Array<{ value: string; label: string }>;
  filters: { enrollmentSearch: string; enrollmentStatus: string; enrollmentSessionId: string };
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  currentCount: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const navigateWithParams = (params: URLSearchParams) => {
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams(searchParams.toString());

    const search = formData.get("enrollmentSearch")?.toString() ?? "";
    const status = formData.get("enrollmentStatus")?.toString() ?? "";
    const sessionId = formData.get("enrollmentSessionId")?.toString() ?? "";

    if (search) params.set("enrollmentSearch", search);
    else params.delete("enrollmentSearch");

    if (status) params.set("enrollmentStatus", status);
    else params.delete("enrollmentStatus");

    if (sessionId) params.set("enrollmentSessionId", sessionId);
    else params.delete("enrollmentSessionId");

    params.set("enrollmentPage", "1");
    navigateWithParams(params);
  };

  const handleReset = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("enrollmentSearch");
    params.delete("enrollmentStatus");
    params.delete("enrollmentSessionId");
    params.set("enrollmentPage", "1");
    navigateWithParams(params);
  };

  const handlePageChange = (nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("enrollmentPage", String(nextPage));
    navigateWithParams(params);
  };

  const handlePageSizeChange = (nextPageSize: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("enrollmentPageSize", nextPageSize);
    params.set("enrollmentPage", "1");
    navigateWithParams(params);
  };

  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = totalItems === 0 ? 0 : from + currentCount - 1;
  const visiblePages = getVisiblePages(totalPages, page);

  const statusOptions = [
    { value: "IN_PROGRESS", label: "En cours" },
    { value: "PASSED", label: "Reussi" },
    { value: "FAILED", label: "Echec" },
    { value: "PENDING", label: "En attente" },
  ];

  return (
    <div className="space-y-5">
      <form onSubmit={handleFilterSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Field
          label="Rechercher un apprenant"
          name="enrollmentSearch"
          placeholder="Nom, prenom, matricule..."
          defaultValue={filters.enrollmentSearch}
        />
        <SelectField
          label="Filtrer par statut"
          name="enrollmentStatus"
          defaultValue={filters.enrollmentStatus}
          options={statusOptions}
        />
        <SelectField
          label="Filtrer par session"
          name="enrollmentSessionId"
          defaultValue={filters.enrollmentSessionId}
          options={sessions}
        />
        <div className="flex items-end gap-3">
          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center rounded-md bg-[color:var(--brand-green)] px-5 text-sm font-semibold text-white transition hover:bg-[color:var(--brand-green-strong)]"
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
          {totalItems} inscription{totalItems > 1 ? "s" : ""} - affichage {from}-{to}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex items-center gap-2 text-sm text-[color:var(--foreground-muted)]">
            <span>Lignes</span>
            <select
              value={String(pageSize)}
              onChange={(event) => handlePageSizeChange(event.target.value)}
              className="h-10 rounded-md border border-[color:var(--stroke)] bg-white px-3 text-sm text-[color:var(--foreground)] outline-none transition focus:border-[color:var(--brand-gold)]"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(Math.max(page - 1, 1))}
              disabled={page <= 1}
              className="inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Prec
            </button>

            {visiblePages.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => handlePageChange(pageNumber)}
                className={`inline-flex h-10 min-w-10 items-center justify-center rounded-md border px-3 text-sm font-medium transition ${
                  pageNumber === page
                    ? "border-[color:var(--brand-green)] bg-[color:var(--brand-green)] text-white"
                    : "border-[color:var(--stroke)] text-[color:var(--foreground)] hover:bg-[color:var(--surface-2)]"
                }`}
              >
                {pageNumber}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handlePageChange(Math.min(page + 1, totalPages))}
              disabled={page >= totalPages}
              className="inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Suiv
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
