import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AppShell } from "./components/AppShell";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ClientsDirectoryPage } from "./pages/ClientsDirectoryPage";
import { LoginPage } from "./pages/LoginPage";
import { MonitorPage } from "./pages/MonitorPage";
import { OnboardingWizardPage } from "./pages/OnboardingWizardPage";
import { OutletDetailPage } from "./pages/OutletDetailPage";

function RequireSuperAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user || user.role !== "SUPER_ADMIN") {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireSuperAdmin>
                <AppShell />
              </RequireSuperAdmin>
            }
          >
            <Route path="/" element={<Navigate to="/clients" replace />} />
            <Route path="/clients" element={<ClientsDirectoryPage />} />
            <Route path="/onboarding" element={<OnboardingWizardPage />} />
            <Route path="/outlets/:outletId" element={<OutletDetailPage />} />
            <Route path="/monitor" element={<MonitorPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/clients" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
