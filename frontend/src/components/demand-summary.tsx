import { ClipboardList, ListTodo, LoaderCircle, CircleCheck } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DemandSummary as DemandSummaryType } from "@/lib/types";

interface DemandSummaryProps {
  summary: DemandSummaryType;
}

const items = [
  {
    key: "total" as const,
    label: "Total",
    icon: ClipboardList,
    accent: "text-primary",
  },
  {
    key: "pendentes" as const,
    label: "Pendentes",
    icon: ListTodo,
    accent: "text-amber-700",
  },
  {
    key: "em_andamento" as const,
    label: "Em andamento",
    icon: LoaderCircle,
    accent: "text-sky-700",
  },
  {
    key: "concluidas" as const,
    label: "Concluídas",
    icon: CircleCheck,
    accent: "text-emerald-700",
  },
];

export function DemandSummary({ summary }: DemandSummaryProps) {
  return (
    <section
      aria-label="Resumo das demandas"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map(({ key, label, icon: Icon, accent }) => (
        <Card key={key} className="border-border/70 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>
            <Icon className={`size-4 ${accent}`} aria-hidden />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {summary[key]}
            </p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
