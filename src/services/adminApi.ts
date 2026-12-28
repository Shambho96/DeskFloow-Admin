import {
  INITIAL_CLIENTS,
  INITIAL_INCIDENTS,
  INITIAL_MONITOR_ITEMS,
} from "../data/mockAdminData";
import type {
  ClientGroup,
  OnboardingPayload,
  OutletSummary,
  PlatformIncident,
  SyncMonitorItem,
  WhatsAppConfig,
} from "../types/admin";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== "false";

let mockClients: ClientGroup[] = structuredClone(INITIAL_CLIENTS);
let mockMonitor: SyncMonitorItem[] = structuredClone(INITIAL_MONITOR_ITEMS);
const mockIncidents: PlatformIncident[] = structuredClone(INITIAL_INCIDENTS);

function getToken(): string | null {
  return localStorage.getItem("deskfloow_admin_token");
}

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAdminAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = localStorage.getItem("deskfloow_admin_refresh_token");
    if (!refreshToken) return null;
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.access_token) return null;
      localStorage.setItem("deskfloow_admin_token", data.access_token);
      if (data.refresh_token) {
        localStorage.setItem("deskfloow_admin_refresh_token", data.refresh_token);
      }
      if (data.user) {
        localStorage.setItem("deskfloow_admin_user", JSON.stringify(data.user));
      }
      return data.access_token as string;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function clearAdminSessionAndRedirect(): never {
  localStorage.removeItem("deskfloow_admin_token");
  localStorage.removeItem("deskfloow_admin_refresh_token");
  localStorage.removeItem("deskfloow_admin_user");
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
  throw new Error("Session expired. Please sign in again.");
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  allowRefresh = true
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    if (res.status === 401 && allowRefresh) {
      const nextToken = await refreshAdminAccessToken();
      if (nextToken) {
        return apiRequest<T>(path, options, false);
      }
      clearAdminSessionAndRedirect();
    }
    if (res.status === 401) {
      clearAdminSessionAndRedirect();
    }
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

function findMockOutlet(outletId: number): OutletSummary {
  for (const client of mockClients) {
    const found = client.outlets.find((o) => o.id === outletId);
    if (found) return found;
  }
  throw new Error(`Outlet #${outletId} not found`);
}

export const adminApi = {
  async listClients(): Promise<ClientGroup[]> {
    if (!USE_MOCK) {
      return apiRequest<ClientGroup[]>("/api/v1/admin/clients");
    }
    return structuredClone(mockClients);
  },

  async getOutlet(outletId: number): Promise<OutletSummary> {
    if (!USE_MOCK) {
      return apiRequest<OutletSummary>(`/api/v1/admin/outlets/${outletId}`);
    }
    return structuredClone(findMockOutlet(outletId));
  },

  async onboardClientAndOutlet(
    payload: OnboardingPayload
  ): Promise<{ client: ClientGroup; outlet: OutletSummary }> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/clients`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    const nextOutletId =
      Math.max(0, ...mockClients.flatMap((c) => c.outlets.map((o) => o.id))) + 1;

    let targetClient: ClientGroup | undefined;
    if (payload.clientMode === "EXISTING" && payload.existingClientId) {
      targetClient = mockClients.find((c) => c.id === payload.existingClientId);
    }

    if (!targetClient) {
      const nextClientId = Math.max(0, ...mockClients.map((c) => c.id)) + 1;
      targetClient = {
        id: nextClientId,
        name: payload.clientName.trim(),
        contactEmail: payload.clientEmail.trim(),
        planName: "Growth PMS + Channel",
        createdAt: new Date().toISOString(),
        outlets: [],
      };
      mockClients = [targetClient, ...mockClients];
    }

    const newOutlet: OutletSummary = {
      id: nextOutletId,
      clientId: targetClient.id,
      name: payload.outletName.trim(),
      city: payload.city.trim(),
      phone: payload.phone.trim(),
      totalRooms: 0,
      roomCategoriesCount: 0,
      managerEmail: payload.managerEmail.trim(),
      zsPropertyId: null,
      zsMode: "NOT_PROVISIONED",
      syncEnabled: false,
      isLive: false,
      lastEventSequence: 0,
      lastFullSyncAt: null,
      whatsapp: null,
      channels: [],
      readinessChecks: {
        propertyProvisioned: false,
        roomsMapped: false,
        initial365dSynced: false,
        channelConnected: false,
        webhookHealthy: true,
      },
    };

    targetClient.outlets.push(newOutlet);
    return {
      client: structuredClone(targetClient),
      outlet: structuredClone(newOutlet),
    };
  },

  async provisionZimmerStack(outletId: number): Promise<OutletSummary> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/outlets/${outletId}/zimmerstack/provision`, {
        method: "POST",
      });
    }
    const outlet = findMockOutlet(outletId);
    if (!outlet.zsPropertyId) {
      outlet.zsPropertyId = 700 + outletId;
      outlet.zsMode = "LIVE";
      outlet.readinessChecks.propertyProvisioned = true;
    }
    return structuredClone(outlet);
  },

  async generateConnectLink(outletId: number): Promise<{ url: string }> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/outlets/${outletId}/zimmerstack/connect-link`, {
        method: "POST",
      });
    }
    const outlet = findMockOutlet(outletId);
    const propId = outlet.zsPropertyId || 700 + outletId;
    const url = `https://connect.zimmerstack.com/link/live-${propId}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    outlet.connectLinkUrl = url;
    return { url };
  },

  async triggerInitialSync(outletId: number): Promise<OutletSummary> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/outlets/${outletId}/zimmerstack/initial-sync`, {
        method: "POST",
      });
    }
    const outlet = findMockOutlet(outletId);
    outlet.lastFullSyncAt = new Date().toISOString();
    outlet.readinessChecks.roomsMapped = true;
    outlet.readinessChecks.initial365dSynced = true;
    outlet.syncEnabled = true;
    mockMonitor.unshift({
      id: Math.floor(9100 + Math.random() * 800),
      direction: "OUTBOX",
      outletId: outlet.id,
      outletName: outlet.name,
      zsPropertyId: outlet.zsPropertyId,
      eventType: "INITIAL_365D_SYNC",
      reference: `init365:${outlet.id}:all-categories`,
      status: "COMPLETED",
      attempts: 1,
      errorMessage: null,
      createdAt: new Date().toISOString(),
    });
    return structuredClone(outlet);
  },

  async goLive(outletId: number): Promise<OutletSummary> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/outlets/${outletId}/zimmerstack/go-live`, {
        method: "POST",
      });
    }
    const outlet = findMockOutlet(outletId);
    outlet.readinessChecks.channelConnected = true;
    outlet.syncEnabled = true;
    outlet.isLive = true;
    return structuredClone(outlet);
  },

  async saveAndTestWhatsApp(
    outletId: number,
    config: WhatsAppConfig
  ): Promise<OutletSummary> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/outlets/${outletId}/whatsapp`, {
        method: "PUT",
        body: JSON.stringify(config),
      });
    }
    const outlet = findMockOutlet(outletId);
    outlet.whatsapp = {
      ...config,
      isActive: true,
      lastTestedAt: new Date().toISOString(),
    };
    return structuredClone(outlet);
  },

  async getMonitorTree(): Promise<import("../types/admin").MonitorTreeResponse> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/ota/monitor/tree`);
    }
    const clients = mockClients.map((c) => {
      const outlets = c.outlets.map((o) => {
        const rows = mockMonitor.filter((m) => m.outletId === o.id);
        return {
          outletId: o.id,
          outletName: o.name,
          city: o.city,
          zsPropertyId: o.zsPropertyId,
          totalCount: rows.length,
          failedCount: rows.filter((r) => r.status === "FAILED").length,
        };
      });
      return {
        clientId: c.id,
        clientName: c.name,
        totalCount: outlets.reduce((s, x) => s + x.totalCount, 0),
        failedCount: outlets.reduce((s, x) => s + x.failedCount, 0),
        outlets,
      };
    });
    const platRows = mockMonitor.filter((m) => m.outletId === 0);
    return {
      clients,
      platform: {
        outletId: 0,
        outletName: "Platform / Unmapped",
        totalCount: platRows.length,
        failedCount: platRows.filter((r) => r.status === "FAILED").length,
      },
      incidents: structuredClone(mockIncidents),
    };
  },

  async getMonitorEvents(params: {
    outletId: number;
    direction?: "ALL" | "OUTBOX" | "INBOX";
    statusFilter?: "ALL" | "FAILED";
    page?: number;
    pageSize?: number;
  }): Promise<import("../types/admin").MonitorEventsPageResponse> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 15;
    const direction = params.direction ?? "ALL";
    const statusFilter = params.statusFilter ?? "ALL";

    if (!USE_MOCK) {
      const qs = new URLSearchParams({
        outlet_id: String(params.outletId),
        direction,
        status_filter: statusFilter,
        page: String(page),
        page_size: String(pageSize),
      });
      return apiRequest(`/api/v1/admin/ota/monitor/events?${qs.toString()}`);
    }

    let rows = mockMonitor.filter((m) => m.outletId === params.outletId);
    if (direction !== "ALL") rows = rows.filter((m) => m.direction === direction);
    if (statusFilter !== "ALL") rows = rows.filter((m) => m.status === statusFilter);
    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const slice = rows.slice((page - 1) * pageSize, page * pageSize);
    return {
      items: structuredClone(slice),
      total,
      page,
      pageSize,
      totalPages,
    };
  },

  async getMonitorFeed(): Promise<{
    items: SyncMonitorItem[];
    incidents: PlatformIncident[];
  }> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/ota/monitor`);
    }
    return {
      items: structuredClone(mockMonitor),
      incidents: structuredClone(mockIncidents),
    };
  },

  async retryMonitorItem(
    id: number,
    direction: "OUTBOX" | "INBOX" = "OUTBOX"
  ): Promise<SyncMonitorItem> {
    if (!USE_MOCK) {
      return apiRequest(`/api/v1/admin/ota/monitor/${id}/retry?direction=${direction}`, {
        method: "POST",
      });
    }
    const item = mockMonitor.find((m) => m.id === id);
    if (!item) throw new Error("Monitor item not found");
    item.status = "COMPLETED";
    item.attempts += 1;
    item.errorMessage = null;
    return structuredClone(item);
  },
};
