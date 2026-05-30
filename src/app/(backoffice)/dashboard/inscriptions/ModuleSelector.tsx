"use client";

import { useState } from "react";

type Module = {
  id: string;
  name: string;
  description?: string | null;
};

export function ModuleSelector({ modules }: { modules: Module[] }) {
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <fieldset className="rounded-md border border-[color:var(--stroke)] bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(246,240,225,0.55))] p-4 shadow-[0_18px_40px_rgba(56,91,42,0.06)]">
      <div className="flex flex-col gap-2 border-b border-[color:var(--stroke)] pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <legend className="text-sm font-semibold text-[color:var(--foreground)]">
            Modules
          </legend>
          <p className="mt-1 text-xs leading-6 text-[color:var(--foreground-muted)]">
            Sélectionnez les modules à inclure dans cette inscription. Une inscription peut concerner plusieurs modules.
          </p>
        </div>
        <span className="inline-flex h-8 items-center rounded-full bg-[color:var(--surface-2)] px-3 text-xs font-medium text-[color:var(--foreground-muted)]">
          {selectedModules.length} module{selectedModules.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-3 lg:grid-cols-4">
        {modules.map((module) => {
          const checked = selectedModules.includes(module.id);

          return (
            <label key={module.id} className="relative block cursor-pointer">
              <input
                type="checkbox"
                name="trainingModuleIds"
                value={module.id}
                checked={checked}
                onChange={() => toggleModule(module.id)}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />

              <div
                className={`flex h-full min-h-[72px] items-start justify-between gap-2 rounded-md border px-3 py-3 transition duration-150 ${
                  checked
                    ? "border-[color:var(--brand-green)] bg-[color:var(--brand-green)] shadow-[0_12px_24px_rgba(56,91,42,0.15)]"
                    : "border-[color:var(--stroke)] bg-white hover:-translate-y-1 hover:shadow-[0_8px_16px_rgba(56,91,42,0.08)]"
                }`}
              >
                <div className="space-y-0.5 flex-1 min-w-0">
                  <p
                    className={`text-xs font-semibold truncate ${
                      checked ? "text-white" : "text-[color:var(--foreground)]"
                    }`}
                  >
                    {module.name}
                  </p>
                  {module.description && (
                    <p
                      className={`text-xs leading-4 truncate ${
                        checked
                          ? "text-white/80"
                          : "text-[color:var(--foreground-muted)]"
                      }`}
                    >
                      {module.description}
                    </p>
                  )}
                </div>

                <span
                  className={`flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-full border-2 transition ${
                    checked
                      ? "border-white bg-transparent"
                      : "border-[color:var(--stroke)] bg-white"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition ${
                      checked ? "bg-white" : "bg-transparent"
                    }`}
                  />
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
