import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Copy,
  Link2,
  MessageSquare,
  RefreshCw,
  Rocket,
  Server,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { WhatsAppBadge, ZimmerStackBadge } from "../components/StatusBadges";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Separator } from "../components/ui/separator";
import { Skeleton } from "../components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { adminApi } from "../services/adminApi";
import type { OutletSummary, WhatsAppProvider } from "../types/admin";

export function OutletDetailPage() {
  const { outletId } = useParams();
  const [outlet, setOutlet] = useState<OutletSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const [waProvider, setWaProvider] = useState<WhatsAppProvider>("AISENSY");
  const [waNumber, setWaNumber] = useState("");
  const [aisensyApiKey, setAisensyApiKey] = useState("");
  const [metaWabaId, setMetaWabaId] = useState("");
  const [metaPhoneId, setMetaPhoneId] = useState("");
  const [metaToken, setMetaToken] = useState("");

  useEffect(() => {
    const id = Number(outletId);
    if (!id) return;
    adminApi
      .getOutlet(id)
      .then((data) => {
        setOutlet(data);
        if (data.whatsapp) {
          setWaProvider(data.whatsapp.provider);
          setWaNumber(data.whatsapp.whatsappNumber);
          setAisensyApiKey(data.whatsapp.aisensyApiKey || "");
          setMetaWabaId(data.whatsapp.metaWabaId || "");
          setMetaPhoneId(data.whatsapp.metaPhoneNumberId || "");
          setMetaToken(data.whatsapp.metaSystemToken || "");
        }
      })
      .finally(() => setLoading(false));
  }, [outletId]);

  async function runAction(
    key: string,
    fn: () => Promise<OutletSummary>,
    successMsg: string
  ) {
    setBusyAction(key);
    try {
      const updated = await fn();
      setOutlet(updated);
      toast.success(successMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleGenerateLink() {
    if (!outlet) return;
    setBusyAction("link");
    try {
      const { url } = await adminApi.generateConnectLink(outlet.id);
      setOutlet({ ...outlet, connectLinkUrl: url });
      toast.success("Connect Link generated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate link");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSaveWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    if (!outlet) return;
    await runAction(
      "whatsapp",
      () =>
        adminApi.saveAndTestWhatsApp(outlet.id, {
          provider: waProvider,
          whatsappNumber: waNumber,
          aisensyApiKey: waProvider === "AISENSY" ? aisensyApiKey : undefined,
          metaWabaId: waProvider === "META_CLOUD" ? metaWabaId : undefined,
          metaPhoneNumberId: waProvider === "META_CLOUD" ? metaPhoneId : undefined,
          metaSystemToken: waProvider === "META_CLOUD" ? metaToken : undefined,
          isActive: true,
        }),
      "WhatsApp credentials saved & test message sent"
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-3.5 w-44" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full mt-3" />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl p-4 border border-border space-y-2.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Skeleton className="h-4 w-4 rounded-full shrink-0" />
                    <Skeleton className="h-3.5 w-52" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Skeleton className="h-9 w-36 rounded-xl" />
                <Skeleton className="h-9 w-32 rounded-xl" />
                <Skeleton className="h-9 w-24 rounded-xl" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-60" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-44 rounded-xl" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!outlet) {
    return (
      <Card>
        <CardContent className="p-10 text-center text-sm text-muted-foreground">
          Outlet not found.
        </CardContent>
      </Card>
    );
  }

  const checklist = [
    { label: "ZimmerStack Property Provisioned", ok: outlet.readinessChecks.propertyProvisioned },
    { label: "Room Types & Rate Plans Mapped", ok: outlet.readinessChecks.roomsMapped },
    { label: "Initial 365-Day Sync Landed", ok: outlet.readinessChecks.initial365dSynced },
    { label: "OTA Channels Connected", ok: outlet.readinessChecks.channelConnected },
    { label: "Company Webhook Healthy", ok: outlet.readinessChecks.webhookHealthy },
  ];
  const readyCount = checklist.filter((c) => c.ok).length;
  const readyPct = Math.round((readyCount / checklist.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <Link
            to="/clients"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            Back to Clients & Outlets
          </Link>
          <h1 className="text-2xl font-bold tracking-tight leading-tight text-foreground">
            {outlet.name}{" "}
            <span className="text-muted-foreground font-normal text-lg">
              · {outlet.city}
            </span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1 tabular-nums">
            Outlet #{outlet.id} · {outlet.totalRooms} rooms · Manager:{" "}
            {outlet.managerEmail} · Event Watermark: #{outlet.lastEventSequence}
          </p>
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
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Server className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>ZimmerStack Channel Manager</CardTitle>
                  <CardDescription>
                    Provision, connect OTAs, push 365-day ARI, and switch Go Live.
                  </CardDescription>
                </div>
              </div>
              <span className="text-xs font-bold text-primary tabular-nums">
                {readyPct}% ready
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mt-3">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${readyPct}%` }}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-2 bg-muted/40 rounded-xl p-4 border border-border">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 text-xs font-medium"
                >
                  {item.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                  )}
                  <span className={item.ok ? "text-foreground" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {!outlet.zsPropertyId && (
                <Button
                  type="button"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() =>
                    runAction(
                      "provision",
                      () => adminApi.provisionZimmerStack(outlet.id),
                      "ZimmerStack property provisioned"
                    )
                  }
                >
                  Provision Property
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyAction !== null || !outlet.zsPropertyId}
                onClick={handleGenerateLink}
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" />
                Generate Connect Link
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyAction !== null || !outlet.zsPropertyId}
                onClick={() =>
                  runAction(
                    "sync",
                    () => adminApi.triggerInitialSync(outlet.id),
                    "365-day initial sync completed"
                  )
                }
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                Sync 365 Days
              </Button>

              {!outlet.isLive && outlet.zsPropertyId && (
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() =>
                    runAction(
                      "golive",
                      () => adminApi.goLive(outlet.id),
                      `${outlet.name} is now LIVE on ZimmerStack!`
                    )
                  }
                >
                  <Rocket className="h-3.5 w-3.5 shrink-0" />
                  Go Live
                </Button>
              )}
            </div>

            {outlet.connectLinkUrl && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-accent/60 border border-border">
                <code className="text-xs font-mono text-accent-foreground flex-1 min-w-0 truncate">
                  {outlet.connectLinkUrl}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(outlet.connectLinkUrl || "");
                    toast.success("Connect Link copied");
                  }}
                >
                  <Copy className="h-3 w-3 shrink-0" />
                  Copy
                </Button>
              </div>
            )}

            <Separator />

            <div>
              <div className="text-xs font-semibold text-foreground mb-2.5">
                Connected OTAs
              </div>
              {outlet.channels.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No OTAs connected yet. Send the Connect Link to the hotel owner.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {outlet.channels.map((ch) => (
                    <div
                      key={ch.id}
                      className="px-3 py-2.5 rounded-xl border border-border flex items-center justify-between text-xs bg-muted/40"
                    >
                      <span className="font-semibold text-foreground">{ch.name}</span>
                      <span
                        className={
                          ch.connected
                            ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                            : "text-muted-foreground"
                        }
                      >
                        {ch.connected ? "Connected" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Per-Outlet WhatsApp Setup</CardTitle>
                <CardDescription>
                  Manage AiSensy or Meta Cloud API credentials for {outlet.name}.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSaveWhatsApp} className="space-y-4">
              <Tabs
                value={waProvider}
                onValueChange={(v) => setWaProvider(v as WhatsAppProvider)}
              >
                <TabsList>
                  <TabsTrigger value="AISENSY">AiSensy</TabsTrigger>
                  <TabsTrigger value="META_CLOUD">Meta Cloud API</TabsTrigger>
                </TabsList>
              </Tabs>

              <div>
                <Label htmlFor="detail-wa-num">WhatsApp Number</Label>
                <Input
                  id="detail-wa-num"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="+91 98200 11223"
                  required
                />
              </div>

              {waProvider === "AISENSY" ? (
                <div>
                  <Label htmlFor="detail-aisensy">AiSensy API Key</Label>
                  <Input
                    id="detail-aisensy"
                    value={aisensyApiKey}
                    onChange={(e) => setAisensyApiKey(e.target.value)}
                    placeholder="aisensy_live_..."
                    className="font-mono"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="detail-waba">WABA ID</Label>
                    <Input
                      id="detail-waba"
                      value={metaWabaId}
                      onChange={(e) => setMetaWabaId(e.target.value)}
                      className="font-mono"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="detail-phoneid">Phone Number ID</Label>
                    <Input
                      id="detail-phoneid"
                      value={metaPhoneId}
                      onChange={(e) => setMetaPhoneId(e.target.value)}
                      className="font-mono"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="detail-token">System User Token</Label>
                    <Input
                      id="detail-token"
                      value={metaToken}
                      onChange={(e) => setMetaToken(e.target.value)}
                      className="font-mono"
                      required
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                variant="success"
                disabled={busyAction !== null}
                className="w-full"
              >
                {busyAction === "whatsapp"
                  ? "Saving & Testing..."
                  : "Save Credentials & Send Test Message"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
