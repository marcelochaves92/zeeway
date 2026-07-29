import type {
  Demand,
  DemandCreate,
  DemandFilters,
  DemandListResponse,
  DemandStatus,
  DemandSummary,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = "Erro ao comunicar com o servidor";
    try {
      const body = await response.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      } else if (Array.isArray(body.detail)) {
        message = body.detail
          .map((item: { msg?: string }) => item.msg)
          .filter(Boolean)
          .join("; ");
      }
    } catch {
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function buildQuery(filters: DemandFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.requester) params.set("requester", filters.requester);
  if (filters.impact) params.set("impact", String(filters.impact));
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.page_size) params.set("page_size", String(filters.page_size));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const api = {
  listDemands: (filters: DemandFilters = {}) =>
    request<DemandListResponse>(`/api/demands${buildQuery(filters)}`),

  getSummary: () => request<DemandSummary>("/api/demands/summary"),

  createDemand: (data: DemandCreate) =>
    request<Demand>("/api/demands", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateStatus: (id: number, status: DemandStatus) =>
    request<Demand>(`/api/demands/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  deleteDemand: (id: number) =>
    request<void>(`/api/demands/${id}`, { method: "DELETE" }),
};

export { ApiError };
