"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function FacturesFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") ?? "";
  const type = searchParams.get("type") ?? "";
  const pageSize = searchParams.get("pageSize") ?? "10";

  const buildQueryParams = (newParams: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    return params.toString();
  };

  const handleFilterChange = (key: string, value: string) => {
    const newParams = buildQueryParams({ [key]: value, page: "1" });
    router.push(newParams ? `?${newParams}` : "?");
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div>
        <label className="block text-sm font-medium mb-2">Statut</label>
        <select
          value={status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="w-full rounded-md border border-[color:var(--stroke)] px-3 py-2 text-sm"
        >
          <option value="">Tous les statuts</option>
          <option value="DRAFT">Brouillon</option>
          <option value="ISSUED">Émise</option>
          <option value="PARTIALLY_PAID">Partiellement payée</option>
          <option value="PAID">Payée</option>
          <option value="CANCELLED">Annulée</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Type</label>
        <select
          value={type}
          onChange={(e) => handleFilterChange("type", e.target.value)}
          className="w-full rounded-md border border-[color:var(--stroke)] px-3 py-2 text-sm"
        >
          <option value="">Tous les types</option>
          <option value="learner">Apprenant</option>
          <option value="client">Client</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Lignes par page</label>
        <select
          value={pageSize}
          onChange={(e) => handleFilterChange("pageSize", e.target.value)}
          className="w-full rounded-md border border-[color:var(--stroke)] px-3 py-2 text-sm"
        >
          <option value="5">5</option>
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="50">50</option>
        </select>
      </div>
    </div>
  );
}
