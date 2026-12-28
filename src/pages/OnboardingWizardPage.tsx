import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Copy,
  Link2,
  MessageSquare,
  Rocket,
  Server,
  Shield,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "../components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Skeleton } from "../components/ui/skeleton";
import { Separator } from "../components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { adminApi } from "../services/adminApi";
import type { ClientGroup, OutletSummary, WhatsAppProvider } from "../types/admin";

export function OnboardingWizardPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [existingClients, setExistingClients] = useState<ClientGroup[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [createdOutlet, setCreatedOutlet] = useState<OutletSummary | null>(null);
  const [busy, setBusy] = useState(false);

  const [clientMode, setClientMode] = useState<"NEW" | "EXISTING">("EXISTING");
  const [existingClientId, setExistingClientId] = useState<number>(1);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [outletName, setOutletName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [managerName, setManagerName] = useState("");
  const [managerEmail, setManagerEmail] = useState("");
  const [managerPassword, setManagerPassword] = useState("");
  const [managerRole, setManagerRole] = useState<"OWNER" | "MANAGER">("OWNER");

  const [waProvider, setWaProvider] = useState<WhatsAppProvider>("AISENSY");
  const [waNumber, setWaNumber] = useState("");
  const [aisensyApiKey, setAisensyApiKey] = useState("");
  const [metaWabaId, setMetaWabaId] = useState("");
  const [metaPhoneId, setMetaPhoneId] = useState("");
  const [metaToken, setMetaToken] = useState("");

  const [connectLink, setConnectLink] = useState<string>("");

  useEffect(() => {
    adminApi
      .listClients()
      .then((list) => {
        setExistingClients(list);
        if (list[0]) setExistingClientId(list[0].id);
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load existing clients");
      })
      .finally(() => setLoadingClients(false));
  }, []);

  async function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { outlet } = await adminApi.onboardClientAndOutlet({
        clientMode,
        existingClientId,
        clientName,
        clientEmail,
        outletName,
        city,
        phone,
        managerName,
        managerEmail,
        managerPassword,
        managerRole,
      });
      setCreatedOutlet(outlet);
      toast.success(`Outlet "${outlet.name}" (#${outlet.id}) created`);
      setStep(2);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create outlet");
    } finally {
      setBusy(false);
    }
  }

  async function handleProvisionZimmerStack() {
    if (!createdOutlet) return;
    setBusy(true);
    try {
      const updated = await adminApi.provisionZimmerStack(createdOutlet.id);
      setCreatedOutlet(updated);
      toast.success(`ZimmerStack Property #${updated.zsPropertyId} provisioned`);
      setStep(3);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Provisioning failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOutlet) return;
    setBusy(true);
    try {
      const updated = await adminApi.saveAndTestWhatsApp(createdOutlet.id, {
        provider: waProvider,
        whatsappNumber: waNumber,
        aisensyApiKey: waProvider === "AISENSY" ? aisensyApiKey : undefined,
        metaWabaId: waProvider === "META_CLOUD" ? metaWabaId : undefined,
        metaPhoneNumberId: waProvider === "META_CLOUD" ? metaPhoneId : undefined,
        metaSystemToken: waProvider === "META_CLOUD" ? metaToken : undefined,
        isActive: true,
      });
      setCreatedOutlet(updated);
      toast.success("WhatsApp saved & test message sent");
      setStep(4);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "WhatsApp setup failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateLink() {
    if (!createdOutlet) return;
    setBusy(true);
    try {
      const { url } = await adminApi.generateConnectLink(createdOutlet.id);
      setConnectLink(url);
      toast.success("1-time OTA Connect Link generated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate link");
    } finally {
      setBusy(false);
    }
  }

  const stepsMeta = [
    { num: 1, title: "Hotel & Login", icon: Building2 },
    { num: 2, title: "ZimmerStack", icon: Server },
    { num: 3, title: "WhatsApp", icon: MessageSquare },
    { num: 4, title: "OTA Link", icon: Link2 },
  ] as const;

  const progressPct = step * 25;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight leading-tight text-foreground">
            Onboard New Hotel
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Simple 4-step setup: Hotel & User → ZimmerStack → WhatsApp → OTA Connect Link.
          </p>
        </div>
        <Badge variant="default" className="tabular-nums">
          Step {step} of 4 · {progressPct}%
        </Badge>
      </div>

      {/* Clean Progress Stepper */}
      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <CardContent className="p-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {stepsMeta.map(({ num, title, icon: Icon }) => {
              const active = step === num;
              const done = step > num;
              return (
                <div
                  key={num}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : done
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                      : "text-muted-foreground bg-muted/40"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <Icon className="h-4 w-4 shrink-0" />
                  )}
                  <span className="truncate">{title}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {step === 1 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>1. Client, Hotel & Primary User</CardTitle>
            <CardDescription>
              Attach to an existing hospitality group or start a new one, then create the hotel and first login.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-3">
            <form onSubmit={handleStep1Submit} className="space-y-6">
              {/* Group Selection */}
              <div className="rounded-xl bg-muted/35 border border-border p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Client Group
                  </span>
                  <Tabs
                    value={clientMode}
                    onValueChange={(v) => setClientMode(v as "NEW" | "EXISTING")}
                  >
                    <TabsList>
                      <TabsTrigger value="EXISTING">Existing Client</TabsTrigger>
                      <TabsTrigger value="NEW">New Client</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {clientMode === "EXISTING" ? (
                  <div>
                    <Label htmlFor="existing-client">Select Client Group</Label>
                    {loadingClients ? (
                      <Skeleton className="h-10 w-full rounded-xl" />
                    ) : (
                      <Select
                        value={existingClients.length > 0 ? String(existingClientId) : ""}
                        onValueChange={(v) => setExistingClientId(Number(v))}
                        disabled={existingClients.length === 0}
                      >
                        <SelectTrigger id="existing-client">
                          <SelectValue placeholder="No existing clients — switch to New Client" />
                        </SelectTrigger>
                        <SelectContent>
                          {existingClients.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                              {c.name} ({c.outlets.length}{" "}
                              {c.outlets.length === 1 ? "outlet" : "outlets"})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="client-name">Client / Group Name</Label>
                      <Input
                        id="client-name"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Oberoi Hospitality"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="client-email">Billing Email</Label>
                      <Input
                        id="client-email"
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="e.g. accounts@hotelgroup.com"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Hotel / Outlet Details */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Hotel / Outlet Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="outlet-name">Hotel Name</Label>
                    <Input
                      id="outlet-name"
                      value={outletName}
                      onChange={(e) => setOutletName(e.target.value)}
                      placeholder="e.g. Taj Nashik"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="outlet-city">City</Label>
                    <Input
                      id="outlet-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Nashik"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="outlet-phone">Phone</Label>
                    <Input
                      id="outlet-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98200 11223"
                      required
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Primary User & Access Role */}
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Primary Login & Access
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setManagerRole("OWNER")}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      managerRole === "OWNER"
                        ? "border-primary bg-primary/10 ring-1 ring-primary"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <Shield
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        managerRole === "OWNER" ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground">
                        OWNER Access
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        All outlets of this client + Team Management
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setManagerRole("MANAGER")}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      managerRole === "MANAGER"
                        ? "border-primary bg-primary/10 ring-1 ring-primary"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <UserCheck
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        managerRole === "MANAGER" ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground">
                        MANAGER Access
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        Scoped only to this hotel outlet
                      </div>
                    </div>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="mgr-name">Full Name</Label>
                    <Input
                      id="mgr-name"
                      value={managerName}
                      onChange={(e) => setManagerName(e.target.value)}
                      placeholder="e.g. Rohan Kulkarni"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="mgr-email">Login Email</Label>
                    <Input
                      id="mgr-email"
                      type="email"
                      value={managerEmail}
                      onChange={(e) => setManagerEmail(e.target.value)}
                      placeholder="e.g. owner@hotel.com"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="mgr-pass">Temporary Password</Label>
                    <Input
                      id="mgr-pass"
                      type="password"
                      value={managerPassword}
                      onChange={(e) => setManagerPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={busy} size="lg">
                  {busy ? "Creating Hotel..." : "Create Hotel & Continue →"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {step === 2 && createdOutlet && (
        <Card>
          <CardHeader>
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Server className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>2. Provision {createdOutlet.name} in ZimmerStack</CardTitle>
                <CardDescription className="mt-1">
                  One click creates the property in ZimmerStack (<code className="font-mono text-[11px]">POST /properties</code>), saves its Property ID, and links it to your active company webhook.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-xl bg-muted/40 border border-border p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <div className="text-muted-foreground">Outlet</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {createdOutlet.name} (#{createdOutlet.id})
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">City</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {createdOutlet.city}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Primary Login</div>
                <div className="font-semibold text-foreground mt-0.5 truncate">
                  {createdOutlet.managerEmail}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Button type="button" variant="ghost" onClick={() => setStep(3)}>
                Skip for now
              </Button>
              <Button
                type="button"
                size="lg"
                disabled={busy}
                onClick={handleProvisionZimmerStack}
              >
                {busy ? "Provisioning..." : "Provision in ZimmerStack"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && createdOutlet && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>3. WhatsApp Credentials</CardTitle>
                <CardDescription>
                  Connect AiSensy or Meta Cloud API for {createdOutlet.name}.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveWhatsApp} className="space-y-5">
              <Tabs
                value={waProvider}
                onValueChange={(v) => setWaProvider(v as WhatsAppProvider)}
              >
                <TabsList>
                  <TabsTrigger value="AISENSY">AiSensy (API Key)</TabsTrigger>
                  <TabsTrigger value="META_CLOUD">Meta Cloud API (Direct)</TabsTrigger>
                </TabsList>
              </Tabs>

              <div>
                <Label htmlFor="wa-num">Hotel WhatsApp Number</Label>
                <Input
                  id="wa-num"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="e.g. +91 98220 44556"
                  required
                />
              </div>

              {waProvider === "AISENSY" ? (
                <div>
                  <Label htmlFor="wa-aisensy">AiSensy API Key</Label>
                  <Input
                    id="wa-aisensy"
                    value={aisensyApiKey}
                    onChange={(e) => setAisensyApiKey(e.target.value)}
                    placeholder="Paste AiSensy Dashboard -> Manage -> API Key"
                    className="font-mono"
                    required
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="wa-waba">WABA ID</Label>
                    <Input
                      id="wa-waba"
                      value={metaWabaId}
                      onChange={(e) => setMetaWabaId(e.target.value)}
                      placeholder="e.g. 109482..."
                      className="font-mono"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="wa-phoneid">Phone Number ID</Label>
                    <Input
                      id="wa-phoneid"
                      value={metaPhoneId}
                      onChange={(e) => setMetaPhoneId(e.target.value)}
                      placeholder="e.g. 448291..."
                      className="font-mono"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="wa-token">System User Token</Label>
                    <Input
                      id="wa-token"
                      value={metaToken}
                      onChange={(e) => setMetaToken(e.target.value)}
                      placeholder="EAAG..."
                      className="font-mono"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="ghost" onClick={() => setStep(4)}>
                  Skip for now
                </Button>
                <Button type="submit" variant="success" disabled={busy}>
                  {busy ? "Testing..." : "Save & Send Test WhatsApp"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {step === 4 && createdOutlet && (
        <Card>
          <CardHeader>
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <CardTitle>{createdOutlet.name} Is Ready!</CardTitle>
                <CardDescription className="mt-1">
                  Send a 1-time OTA Connect Link to the hotel owner (Live key only), or open the Outlet Control page to manage rooms & Go Live.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="tabular-nums">
                Outlet #{createdOutlet.id}
              </Badge>
              <Badge variant={createdOutlet.zsPropertyId ? "success" : "warning"} className="tabular-nums">
                {createdOutlet.zsPropertyId
                  ? `ZimmerStack #${createdOutlet.zsPropertyId}`
                  : "ZimmerStack Not Provisioned"}
              </Badge>
              <Badge variant={createdOutlet.whatsapp?.isActive ? "success" : "secondary"}>
                {createdOutlet.whatsapp?.isActive ? "WhatsApp Active" : "WhatsApp Skipped"}
              </Badge>
            </div>

            {!connectLink ? (
              <Button
                type="button"
                variant="outline"
                disabled={busy || !createdOutlet.zsPropertyId}
                onClick={handleGenerateLink}
              >
                <Link2 className="h-4 w-4 shrink-0" />
                {busy ? "Generating..." : "Generate 1-Time OTA Connect Link (Live Key)"}
              </Button>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50 border border-border">
                <code className="text-xs font-mono text-foreground flex-1 min-w-0 truncate">
                  {connectLink}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(connectLink);
                    toast.success("Connect Link copied");
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <Button asChild variant="ghost" size="sm">
                <Link to="/clients">← Back to Directory</Link>
              </Button>
              <Button asChild>
                <Link to={`/outlets/${createdOutlet.id}`}>
                  <Rocket className="h-4 w-4 shrink-0" />
                  Open Outlet Control Page
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
