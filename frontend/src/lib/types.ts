export type DemandStatus =
  | "Pendente"
  | "Em andamento"
  | "Concluída"
  | "Cancelada";

export const DEMAND_STATUSES: DemandStatus[] = [
  "Pendente",
  "Em andamento",
  "Concluída",
  "Cancelada",
];

export interface Demand {
  id: number;
  title: string;
  description: string;
  requester: string;
  impact: number;
  urgency: number;
  status: DemandStatus;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface DemandCreate {
  title: string;
  description: string;
  requester: string;
  impact: number;
  urgency: number;
}

export interface DemandListResponse {
  items: Demand[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DemandSummary {
  total: number;
  pendentes: number;
  em_andamento: number;
  concluidas: number;
}

export interface DemandFilters {
  status?: DemandStatus | "";
  requester?: string;
  impact?: number | "";
  search?: string;
  page?: number;
  page_size?: number;
}
