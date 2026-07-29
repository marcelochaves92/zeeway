"use client";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEMAND_STATUSES, type DemandFilters, type DemandStatus } from "@/lib/types";

interface DemandFiltersProps {
  filters: DemandFilters;
  onChange: (filters: DemandFilters) => void;
}

export function DemandFiltersBar({ filters, onChange }: DemandFiltersProps) {
  return (
    <section
      aria-label="Filtros"
      className="grid gap-3 rounded-xl border border-border/70 bg-white/70 p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
        <Label htmlFor="search">Busca</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="search"
            placeholder="Título ou descrição"
            className="pl-8"
            value={filters.search ?? ""}
            onChange={(event) =>
              onChange({ ...filters, search: event.target.value, page: 1 })
            }
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Status</Label>
        <Select
          value={filters.status || "all"}
          onValueChange={(value) =>
            onChange({
              ...filters,
              status: value === "all" ? "" : (value as DemandStatus),
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {DEMAND_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="requester">Solicitante</Label>
        <Input
          id="requester"
          placeholder="Nome do solicitante"
          value={filters.requester ?? ""}
          onChange={(event) =>
            onChange({ ...filters, requester: event.target.value, page: 1 })
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label>Impacto</Label>
        <Select
          value={filters.impact ? String(filters.impact) : "all"}
          onValueChange={(value) =>
            onChange({
              ...filters,
              impact: value === "all" ? "" : Number(value),
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {[1, 2, 3, 4, 5].map((level) => (
              <SelectItem key={level} value={String(level)}>
                {level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}
