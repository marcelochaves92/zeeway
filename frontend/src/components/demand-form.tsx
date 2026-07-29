"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { DemandCreate } from "@/lib/types";

interface DemandFormProps {
  onSubmit: (data: DemandCreate) => Promise<void>;
}

const INITIAL: DemandCreate = {
  title: "",
  description: "",
  requester: "",
  impact: 3,
  urgency: 3,
};

export function DemandForm({ onSubmit }: DemandFormProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<DemandCreate>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof DemandCreate, string>>>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const next: Partial<Record<keyof DemandCreate, string>> = {};
    if (!form.title.trim()) next.title = "Título é obrigatório";
    else if (form.title.trim().length > 200)
      next.title = "Título deve ter no máximo 200 caracteres";
    if (!form.description.trim()) next.description = "Descrição é obrigatória";
    if (!form.requester.trim()) next.requester = "Solicitante é obrigatório";
    else if (form.requester.trim().length > 100)
      next.requester = "Solicitante deve ter no máximo 100 caracteres";
    if (form.impact < 1 || form.impact > 5)
      next.impact = "Impacto deve ser entre 1 e 5";
    if (form.urgency < 1 || form.urgency > 5)
      next.urgency = "Urgência deve ser entre 1 e 5";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        requester: form.requester.trim(),
      });
      setForm(INITIAL);
      setErrors({});
      setOpen(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Não foi possível criar a demanda";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" />
          Nova demanda
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cadastrar demanda</DialogTitle>
          <DialogDescription>
            Prioridade calculada no servidor: (Impacto × 2) + Urgência
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex.: Exportar relatórios em CSV"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && (
              <p id="title-error" role="alert" className="text-sm text-destructive">
                {errors.title}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Descreva a necessidade de produto"
              rows={4}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description ? "description-error" : undefined
              }
            />
            {errors.description && (
              <p
                id="description-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {errors.description}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="requester">Solicitante</Label>
            <Input
              id="requester"
              value={form.requester}
              onChange={(e) => setForm({ ...form, requester: e.target.value })}
              placeholder="Nome de quem solicitou"
              aria-invalid={!!errors.requester}
              aria-describedby={
                errors.requester ? "requester-error" : undefined
              }
            />
            {errors.requester && (
              <p
                id="requester-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {errors.requester}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Impacto</Label>
              <Select
                value={String(form.impact)}
                onValueChange={(value) =>
                  setForm({ ...form, impact: Number(value) })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <SelectItem key={level} value={String(level)}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Urgência</Label>
              <Select
                value={String(form.urgency)}
                onValueChange={(value) =>
                  setForm({ ...form, urgency: Number(value) })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <SelectItem key={level} value={String(level)}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Salvando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
