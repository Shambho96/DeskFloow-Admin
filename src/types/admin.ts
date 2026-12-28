export type WhatsAppProvider = "AISENSY" | "META_CLOUD";

export type ZimmerStackMode = "SANDBOX" | "LIVE" | "NOT_PROVISIONED";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "SUPER_ADMIN";
}

export interface WhatsAppConfig {
  provider: WhatsAppProvider;
  whatsappNumber: string;
  aisensyApiKey?: string;
  metaWabaId?: string;
  metaPhoneNumberId?: string;
  metaSystemToken?: string;
  isActive: boolean;
  lastTestedAt?: string | null;
}

export interface OtaChannelStatus {
  id: string;
  name: "Booking.com" | "MakeMyTrip" | "Goibibo" | "Agoda" | "Airbnb";
  connected: boolean;
  lastSyncAt?: string | null;
  status: "HEALTHY" | "WARNING" | "DISCONNECTED";
}

export interface OutletSummary {
  id: number;
  clientId: number;
  name: string;
  city: string;
  phone: string;
  totalRooms: number;
  roomCategoriesCount: number;
  managerEmail: string;
  zsPropertyId: number | null;
  zsMode: ZimmerStackMode;
  syncEnabled: boolean;
  isLive: boolean;
  lastEventSequence: number;
  lastFullSyncAt: string | null;
  connectLinkUrl?: string | null;
  whatsapp: WhatsAppConfig | null;
  channels: OtaChannelStatus[];
  readinessChecks: {
    propertyProvisioned: boolean;
    roomsMapped: boolean;
    initial365dSynced: boolean;
    channelConnected: boolean;
    webhookHealthy: boolean;
  };
}

export interface ClientGroup {
  id: number;
  name: string;
  contactEmail: string;
  planName: string;
  createdAt: string;
  outlets: OutletSummary[];
}

export interface SyncMonitorItem {
  id: number;
  direction: "OUTBOX" | "INBOX";
  outletId: number;
  outletName: string;
  zsPropertyId: number | null;
  eventType: string;
  reference: string;
  status: "FAILED" | "PENDING" | "PROCESSING" | "COMPLETED";
  attempts: number;
  errorMessage: string | null;
  createdAt: string;
}

export interface PlatformIncident {
  id: string;
  title: string;
  severity: "WARNING" | "CRITICAL";
  affectedPropertyIds: number[];
  startedAt: string;
}

export interface MonitorOutletFolder {
  outletId: number;
  outletName: string;
  city?: string;
  zsPropertyId?: number | null;
  totalCount: number;
  failedCount: number;
}

export interface MonitorClientFolder {
  clientId: number;
  clientName: string;
  totalCount: number;
  failedCount: number;
  outlets: MonitorOutletFolder[];
}

export interface MonitorTreeResponse {
  clients: MonitorClientFolder[];
  platform: MonitorOutletFolder;
  incidents: PlatformIncident[];
}

export interface MonitorEventsPageResponse {
  items: SyncMonitorItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface OnboardingPayload {
  clientMode: "NEW" | "EXISTING";
  existingClientId?: number;
  clientName: string;
  clientEmail: string;
  outletName: string;
  city: string;
  phone: string;
  managerName: string;
  managerEmail: string;
  managerPassword: string;
  managerRole: "OWNER" | "MANAGER";
}
