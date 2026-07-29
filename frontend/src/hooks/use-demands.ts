"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type {
  Demand,
  DemandCreate,
  DemandFilters,
  DemandStatus,
  DemandSummary,
} from "@/lib/types";

const EMPTY_SUMMARY: DemandSummary = {
  total: 0,
  pendentes: 0,
  em_andamento: 0,
  concluidas: 0,
};

export function useDemands(filters: DemandFilters) {
  const [demands, setDemands] = useState<Demand[]>([]);
  const [summary, setSummary] = useState<DemandSummary>(EMPTY_SUMMARY);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, summaryData] = await Promise.all([
        api.listDemands(filters),
        api.getSummary(),
      ]);
      setDemands(list.items);
      setTotal(list.total);
      setTotalPages(list.total_pages);
      setSummary(summaryData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao carregar demandas";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [
    filters.status,
    filters.requester,
    filters.impact,
    filters.search,
    filters.page,
    filters.page_size,
  ]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const createDemand = async (data: DemandCreate) => {
    await api.createDemand(data);
    toast.success("Demanda criada com sucesso");
    await fetchData();
  };

  const updateStatus = async (id: number, status: DemandStatus) => {
    try {
      const updated = await api.updateStatus(id, status);
      setDemands((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      toast.success("Status atualizado");
      const summaryData = await api.getSummary();
      setSummary(summaryData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao atualizar status";
      toast.error(message);
      await fetchData();
    }
  };

  const deleteDemand = async (id: number) => {
    try {
      await api.deleteDemand(id);
      toast.success("Demanda removida");
      await fetchData();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao remover demanda";
      toast.error(message);
    }
  };

  return {
    demands,
    summary,
    total,
    totalPages,
    loading,
    error,
    refresh: fetchData,
    createDemand,
    updateStatus,
    deleteDemand,
  };
}
