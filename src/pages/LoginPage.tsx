import React, { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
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
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("adesh@deskfloow.in");
  const [password, setPassword] = useState("superadmin123");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Signed in as SUPER_ADMIN");
      navigate("/clients");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_color-mix(in_oklch,var(--primary)_16%,transparent),_transparent_60%)]" />

      <Card className="relative w-full max-w-md rounded-xl shadow-lg border-border">
        <CardHeader className="p-8 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm ring-1 ring-primary/20">
              <ShieldCheck className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-xl tracking-[-0.02em]">
                DeskFloow Control Panel
              </CardTitle>
              <CardDescription className="mt-0.5">
                Internal SUPER_ADMIN Portal · admin.deskfloow.in
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-8 pb-8 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="admin-email">Super Admin Email</Label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="adesh@deskfloow.in"
                required
              />
            </div>

            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              <Lock className="h-4 w-4 shrink-0" />
              {loading ? "Verifying SUPER_ADMIN..." : "Sign In to Control Panel"}
            </Button>
          </form>

          <div className="rounded-xl bg-muted/60 border border-border p-3.5 text-xs text-muted-foreground leading-relaxed">
            Hotel staff accounts (<code className="font-mono text-foreground">manager@...</code>)
            are blocked here and must use{" "}
            <span className="font-semibold text-foreground">app.deskfloow.in</span>.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
