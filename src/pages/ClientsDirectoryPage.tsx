import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  Hotel,
  MessageSquare,
  Plus,
  Radio,
  Search,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { WhatsAppBadge, ZimmerStackBadge } from "../components/StatusBadges";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Skeleton } from "../components/ui/skeleton";
import { adminApi } from "../services/adminApi";
import type { ClientGroup } from "../types/admin";

export function ClientsDirectoryPage() {
  const [clients, setClients] = useState<ClientGroup[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .listClients()
      .then(setClients)
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load clients");
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const allOutlets = clients.flatMap((c) => c.outlets);
    return {
      totalClients: clients.length,
      totalOutlets: allOutlets.length,
      liveOta: allOutlets.filter((o) => o.isLive).length,
      whatsappReady: allOutlets.filter((o) => o.whatsapp?.isActive).length,
    };
  }, [clients]);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients
      .map((client) => {
        const clientMatches =
          client.name.toLowerCase().includes(q) ||
          client.contactEmail.toLowerCase().includes(q);
        const matchingOutlets = client.outlets.filter(
          (o) =>
            o.name.toLowerCase().includes(q) ||
            o.city.toLowerCase().includes(q) ||
            String(o.zsPropertyId || "").includes(q)
        );
        if (clientMatches) return client;
        if (matchingOutlets.length > 0) {
          return { ...client, outlets: matchingOutlets };
        }
        return null;
      })
      .filter((c): c is ClientGroup => c !== null);
  }, [clients, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight leading-tight text-foreground">
            Clients & Hotel Outlets
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage multi-property hotel groups, ZimmerStack provisioning, and per-outlet WhatsApp.
          </p>
        </div>
        <Button asChild>
          <Link to="/onboarding">
            <Plus className="h-4 w-4 shrink-0" />
            Onboard Client / Outlet
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Client Groups",
            value: stats.totalClients,
            icon: Building2,
            tone: "bg-primary/10 text-primary",
          },
          {
            label: "Total Outlets",
            value: stats.totalOutlets,
            icon: Hotel,
            tone: "bg-accent text-accent-foreground",
          },
          {
            label: "ZimmerStack Live",
            value: stats.liveOta,
            icon: Radio,
            tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "WhatsApp Ready",
            value: stats.whatsappReady,
            icon: MessageSquare,
            tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label}>
            <CardContent className="p-4 flex items-center gap-3.5">
              <div
                className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${tone}`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-muted-foreground">
                  {label}
                </div>
                <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                  {value}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client, outlet, city, or ZS property ID..."
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="px-5 py-4 bg-muted/40 border-b border-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <div className="divide-y divide-border">
                {[1, 2].map((j) => (
                  <div
                    key={j}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-6 w-28 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                      <Skeleton className="h-8 w-20 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : filteredClients.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            No matching clients or outlets found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredClients.map((client) => (
            <Card key={client.id} className="overflow-hidden">
              <div className="px-5 py-4 bg-muted/40 border-b border-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 shrink-0 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {client.name
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="font-bold text-foreground truncate">
                        {client.name}
                      </h2>
                      <Badge variant="default" className="rounded-md">
                        {client.planName}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate tabular-nums">
                      Client #{client.id} · {client.contactEmail}
                    </p>
                  </div>
                </div>
                <div className="text-xs font-semibold text-muted-foreground tabular-nums whitespace-nowrap">
                  {client.outlets.length}{" "}
                  {client.outlets.length === 1 ? "outlet" : "outlets"}
                </div>
              </div>

              <div className="divide-y divide-border">
                {client.outlets.map((outlet) => (
                  <div
                    key={outlet.id}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="min-w-[220px] flex-1">
                      <div className="font-semibold text-sm text-foreground">
                        {outlet.name}
                        <span className="text-muted-foreground font-normal ml-2">
                          ({outlet.city})
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                        Outlet #{outlet.id} · {outlet.totalRooms} rooms ·{" "}
                        {outlet.managerEmail}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <ZimmerStackBadge
                        mode={outlet.zsMode}
                        isLive={outlet.isLive}
                        propertyId={outlet.zsPropertyId}
                      />
                      <WhatsAppBadge
                        configured={Boolean(outlet.whatsapp?.isActive)}
                        provider={outlet.whatsapp?.provider}
                      />
                      <Button asChild variant="secondary" size="sm" className="ml-1">
                        <Link to={`/outlets/${outlet.id}`}>
                          Manage
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
