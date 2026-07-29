"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";

import { DemandFiltersBar } from "@/components/demand-filters";
import { DemandForm } from "@/components/demand-form";
import { DemandSummary } from "@/components/demand-summary";
import { DemandTable } from "@/components/demand-table";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { useDemands } from "@/hooks/use-demands";
import type { DemandFilters } from "@/lib/types";

function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function DemandsPanel() {
  const [filters, setFilters] = useState<DemandFilters>({
    status: "",
    requester: "",
    impact: "",
    search: "",
    page: 1,
    page_size: 10,
  });

  const debouncedSearch = useDebouncedValue(filters.search ?? "");
  const debouncedRequester = useDebouncedValue(filters.requester ?? "");

  const queryFilters = useMemo(
    () => ({
      ...filters,
      search: debouncedSearch,
      requester: debouncedRequester,
    }),
    [filters, debouncedSearch, debouncedRequester],
  );

  const {
    demands,
    summary,
    total,
    totalPages,
    loading,
    error,
    createDemand,
    updateStatus,
    deleteDemand,
    refresh,
  } = useDemands(queryFilters);

  const page = filters.page ?? 1;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium tracking-wide text-primary uppercase">
            Zeeway
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Painel de Demandas
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Registre, priorize e acompanhe solicitações de produto. A ordenação
            padrão usa a prioridade calculada no servidor.
          </p>
        </div>
        <DemandForm onSubmit={createDemand} />
      </header>

      {loading && demands.length === 0 ? (
        <LoadingState />
      ) : (
        <>
          <DemandSummary summary={summary} />

          <DemandFiltersBar filters={filters} onChange={setFilters} />

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div className="flex-1">
                <p className="font-medium text-destructive">
                  Não foi possível carregar as demandas
                </p>
                <p className="mt-0.5 text-muted-foreground">{error}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => void refresh()}>
                Tentar novamente
              </Button>
            </div>
          ) : demands.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <DemandTable
                demands={demands}
                onStatusChange={(id, status) => void updateStatus(id, status)}
                onDelete={(id) => void deleteDemand(id)}
              />

              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <p>
                  {total} demanda{total === 1 ? "" : "s"}
                  {totalPages > 0 ? ` · página ${page} de ${totalPages}` : ""}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1 || loading}
                    onClick={() => setFilters({ ...filters, page: page - 1 })}
                  >
                    <ChevronLeft className="size-4" />
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages || loading}
                    onClick={() => setFilters({ ...filters, page: page + 1 })}
                  >
                    Próxima
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
