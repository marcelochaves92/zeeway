"use client";

import { Trash2 } from "lucide-react";

import { StatusBadge } from "@/components/status-badge";
import { StatusSelect } from "@/components/status-select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Demand, DemandStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface DemandTableProps {
  demands: Demand[];
  onStatusChange: (id: number, status: DemandStatus) => void;
  onDelete: (id: number) => void;
}

export function DemandTable({
  demands,
  onStatusChange,
  onDelete,
}: DemandTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/70 bg-white/80">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[180px]">Título</TableHead>
            <TableHead>Solicitante</TableHead>
            <TableHead className="text-center">Impacto</TableHead>
            <TableHead className="text-center">Urgência</TableHead>
            <TableHead className="text-center">Prioridade</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Criada em</TableHead>
            <TableHead className="w-[60px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {demands.map((demand) => (
            <TableRow key={demand.id}>
              <TableCell>
                <div className="max-w-[280px]">
                  <p className="font-medium leading-snug">{demand.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {demand.description}
                  </p>
                </div>
              </TableCell>
              <TableCell>{demand.requester}</TableCell>
              <TableCell className="text-center tabular-nums">
                {demand.impact}
              </TableCell>
              <TableCell className="text-center tabular-nums">
                {demand.urgency}
              </TableCell>
              <TableCell className="text-center">
                <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-primary px-2 py-0.5 text-sm font-semibold text-primary-foreground tabular-nums">
                  {demand.priority}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-1.5">
                  <StatusBadge status={demand.status} className="w-fit" />
                  <StatusSelect
                    value={demand.status}
                    onChange={(status) => onStatusChange(demand.id, status)}
                  />
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(demand.created_at)}
              </TableCell>
              <TableCell>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="min-h-11 min-w-11 text-muted-foreground hover:text-destructive"
                      aria-label={`Remover ${demand.title}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remover demanda?</AlertDialogTitle>
                      <AlertDialogDescription>
                        A demanda &quot;{demand.title}&quot; será removida
                        permanentemente.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive text-white hover:bg-destructive/90"
                        onClick={() => onDelete(demand.id)}
                      >
                        Remover
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
