import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Folder,
  Globe,
  Hotel,
  RefreshCw,
  RotateCw,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Skeleton } from "../components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { adminApi } from "../services/adminApi";
import type {
  MonitorClientFolder,
  MonitorEventsPageResponse,
  MonitorOutletFolder,
  PlatformIncident,
  SyncMonitorItem,
} from "../types/admin";

type FilterTab = "ALL" | "FAILED" | "OUTBOX" | "INBOX";

const PAGE_SIZE = 15;

export function MonitorPage() {
  const [clients, setClients] = useState<MonitorClientFolder[]>([]);
  const [platformFolder, setPlatformFolder] = useState<MonitorOutletFolder | null>(null);
  const [incidents, setIncidents] = useState<PlatformIncident[]>([]);
  const [loadingTree, setLoadingTree] = useState(true);

  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedOutlet, setSelectedOutlet] = useState<MonitorOutletFolder | null>(null);

  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [page, setPage] = useState(1);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [pageData, setPageData] = useState<MonitorEventsPageResponse | null>(null);

  const [retryingId, setRetryingId] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<SyncMonitorItem | null>(null);

  const activeClient =
    selectedClientId !== null
      ? clients.find((c) => c.clientId === selectedClientId) || null
      : null;

  function loadTree() {
    setLoadingTree(true);
    adminApi
      .getMonitorTree()
      .then((res) => {
        setClients(res.clients);
        setPlatformFolder(res.platform);
        setIncidents(res.incidents);
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load monitor tree");
      })
      .finally(() => setLoadingTree(false));
  }

  useEffect(() => {
    loadTree();
  }, []);

  async function fetchOutletEvents(
    outletId: number,
    nextFilter: FilterTab,
    nextPage: number
  ) {
    setFilter(nextFilter);
    setPage(nextPage);
    setLoadingEvents(true);
    const direction =
      nextFilter === "OUTBOX" || nextFilter === "INBOX" ? nextFilter : "ALL";
    const statusFilter = nextFilter === "FAILED" ? "FAILED" : "ALL";

    try {
      const data = await adminApi.getMonitorEvents({
        outletId,
        direction,
        statusFilter,
        page: nextPage,
        pageSize: PAGE_SIZE,
      });
      setPageData(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load outlet events");
    } finally {
      setLoadingEvents(false);
    }
  }

  function openClientFolder(client: MonitorClientFolder) {
    setSelectedClientId(client.clientId);
    setSelectedOutlet(null);
    setPageData(null);
  }

  function openOutletFolder(outlet: MonitorOutletFolder) {
    setSelectedOutlet(outlet);
    fetchOutletEvents(outlet.outletId, "ALL", 1);
  }

  function goToRoot() {
    setSelectedClientId(null);
    setSelectedOutlet(null);
    setPageData(null);
  }

  function goBackOneLevel() {
    if (selectedOutlet && activeClient) {
      setSelectedOutlet(null);
      setPageData(null);
      return;
    }
    goToRoot();
  }

  async function handleRetry(item: SyncMonitorItem) {
    setRetryingId(item.id);
    try {
      await adminApi.retryMonitorItem(item.id, item.direction);
      toast.success(`Job #${item.id} retried`);
      if (selectedOutlet) {
        await fetchOutletEvents(selectedOutlet.outletId, filter, page);
      }
      loadTree();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Retry failed");
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight leading-tight text-foreground">
            Global Sync & Webhook Monitor
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Open a Client → Outlet folder to inspect paginated{" "}
            <code className="font-mono text-xs">OUTBOX</code> &{" "}
            <code className="font-mono text-xs">INBOX</code> history.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            if (selectedOutlet) {
              fetchOutletEvents(selectedOutlet.outletId, filter, page);
            } else {
              loadTree();
            }
          }}
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0" />
          Refresh
        </Button>
      </div>

      {incidents.map((inc) => (
        <div
          key={inc.id}
          className="rounded-2xl bg-amber-500/10 border border-amber-500/25 px-4 py-3.5 flex items-start gap-3 text-amber-800 dark:text-amber-300"
        >
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <div className="font-bold">
              ZimmerStack Platform Incident · {inc.severity}
            </div>
            <div className="mt-0.5 tabular-nums">
              {inc.title} (Affected ZS Properties:{" "}
              {inc.affectedPropertyIds.map((p) => `#${p}`).join(", ")})
            </div>
          </div>
        </div>
      ))}

      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-xl px-4 py-2.5 shadow-2xs">
        <div className="flex items-center gap-1.5 text-xs font-semibold flex-wrap">
          <button
            type="button"
            onClick={goToRoot}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              !activeClient && !selectedOutlet
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            All Folders
          </button>

          {activeClient && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <button
                type="button"
                onClick={() => openClientFolder(activeClient)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  !selectedOutlet
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {activeClient.clientName}
              </button>
            </>
          )}

          {selectedOutlet && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary tabular-nums">
                {selectedOutlet.outletName}
                {selectedOutlet.zsPropertyId ? ` (#${selectedOutlet.zsPropertyId})` : ""}
              </span>
            </>
          )}
        </div>

        {(activeClient || selectedOutlet) && (
          <Button type="button" variant="ghost" size="sm" onClick={goBackOneLevel}>
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            Back
          </Button>
        )}
      </div>

      {loadingTree ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-5 h-full">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-11 w-11 rounded-2xl shrink-0" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
            </Card>
          ))}
        </div>
      ) : selectedOutlet ? (
        /* Level 3: Inside Outlet Folder -> Full-width Paginated Events */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              value={filter}
              onValueChange={(v) =>
                fetchOutletEvents(selectedOutlet.outletId, v as FilterTab, 1)
              }
            >
              <TabsList>
                <TabsTrigger value="ALL">All Events</TabsTrigger>
                <TabsTrigger value="FAILED">Failed</TabsTrigger>
                {selectedOutlet.outletId > 0 && (
                  <TabsTrigger value="OUTBOX">OUTBOX</TabsTrigger>
                )}
                <TabsTrigger value="INBOX">INBOX</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <Card className="overflow-hidden">
            {loadingEvents ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Direction</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-5 w-16 rounded-md" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-36" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-24 rounded-full" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-40" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="h-8 w-16 rounded-xl ml-auto" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : !pageData || pageData.items.length === 0 ? (
              <CardContent className="p-10 text-center text-xs text-muted-foreground">
                No events found for this filter.
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Direction</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageData.items.map((item) => (
                    <TableRow key={`${item.direction}-${item.id}`}>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant={item.direction === "OUTBOX" ? "default" : "info"}
                          className="rounded-md"
                        >
                          {item.direction}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-foreground whitespace-nowrap">
                        {item.eventType}
                      </TableCell>
                      <TableCell className="font-mono text-muted-foreground whitespace-nowrap">
                        {item.reference}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge
                          variant={
                            item.status === "FAILED"
                              ? "destructive"
                              : item.status === "COMPLETED"
                              ? "success"
                              : "warning"
                          }
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-xs leading-relaxed">
                        {item.errorMessage || "Synced cleanly"}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap space-x-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedItem(item)}
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          Inspect
                        </Button>
                        {item.status === "FAILED" && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={retryingId === item.id}
                            onClick={() => handleRetry(item)}
                          >
                            <RotateCw className="h-3 w-3 shrink-0" />
                            Retry
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>

          {pageData && pageData.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="tabular-nums">
                Showing page <strong>{pageData.page}</strong> of{" "}
                <strong>{pageData.totalPages}</strong> ({pageData.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pageData.page <= 1}
                  onClick={() =>
                    fetchOutletEvents(
                      selectedOutlet.outletId,
                      filter,
                      pageData.page - 1
                    )
                  }
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pageData.page >= pageData.totalPages}
                  onClick={() =>
                    fetchOutletEvents(
                      selectedOutlet.outletId,
                      filter,
                      pageData.page + 1
                    )
                  }
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : activeClient ? (
        /* Level 2: Inside Client Folder -> Outlet Folder Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeClient.outlets.map((outlet) => (
            <button
              key={outlet.outletId}
              type="button"
              onClick={() => openOutletFolder(outlet)}
              className="text-left group cursor-pointer"
            >
              <Card className="p-5 h-full transition-all duration-150 group-hover:ring-2 group-hover:ring-primary/40 group-active:scale-[0.98]">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 shrink-0 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <Hotel className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {outlet.failedCount > 0 && (
                      <Badge variant="destructive" className="tabular-nums">
                        {outlet.failedCount} failed
                      </Badge>
                    )}
                    <Badge variant="secondary" className="tabular-nums">
                      {outlet.totalCount} events
                    </Badge>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="font-bold text-sm text-foreground truncate">
                    {outlet.outletName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                    {outlet.city || "Hotel"} ·{" "}
                    {outlet.zsPropertyId ? `ZS #${outlet.zsPropertyId}` : "Not provisioned"}
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      ) : (
        /* Level 1: Root -> Client Folder Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <button
              key={client.clientId}
              type="button"
              onClick={() => openClientFolder(client)}
              className="text-left group cursor-pointer"
            >
              <Card className="p-5 h-full transition-all duration-150 group-hover:ring-2 group-hover:ring-primary/40 group-active:scale-[0.98]">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 shrink-0 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Folder className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {client.failedCount > 0 && (
                      <Badge variant="destructive" className="tabular-nums">
                        {client.failedCount} failed
                      </Badge>
                    )}
                    <Badge variant="secondary" className="tabular-nums">
                      {client.totalCount} events
                    </Badge>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="font-bold text-sm text-foreground truncate">
                    {client.clientName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                    {client.outlets.length}{" "}
                    {client.outlets.length === 1 ? "outlet folder" : "outlet folders"}
                  </div>
                </div>
              </Card>
            </button>
          ))}

          {platformFolder && (
            <button
              type="button"
              onClick={() => openOutletFolder(platformFolder)}
              className="text-left group cursor-pointer"
            >
              <Card className="p-5 h-full transition-all duration-150 group-hover:ring-2 group-hover:ring-primary/40 group-active:scale-[0.98]">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 shrink-0 rounded-2xl bg-accent text-accent-foreground flex items-center justify-center">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {platformFolder.failedCount > 0 && (
                      <Badge variant="destructive" className="tabular-nums">
                        {platformFolder.failedCount} failed
                      </Badge>
                    )}
                    <Badge variant="secondary" className="tabular-nums">
                      {platformFolder.totalCount} events
                    </Badge>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="font-bold text-sm text-foreground truncate">
                    {platformFolder.outletName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Pings, incidents & unmapped sandbox events
                  </div>
                </div>
              </Card>
            </button>
          )}
        </div>
      )}

      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => !open && setSelectedItem(null)}
      >
        <DialogContent>
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selectedItem.direction} Job #{selectedItem.id}
                </DialogTitle>
                <DialogDescription className="tabular-nums">
                  {selectedItem.outletName} (ZS #{selectedItem.zsPropertyId}) · Attempts:{" "}
                  {selectedItem.attempts}
                </DialogDescription>
              </DialogHeader>
              <pre className="rounded-xl bg-muted/70 text-foreground border border-border p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                {JSON.stringify(selectedItem, null, 2)}
              </pre>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
