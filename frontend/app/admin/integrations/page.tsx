"use client";
import { useState, useEffect, useCallback } from "react";
import integrationsService, { Integration } from "@/services/integrations.service";
import { toast, Toaster } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

// ─── Helpers ────────────────────────────────────────────────────────────────

function getSecretFields(apiKeyRef?: string): { key: string; label: string; isSecret: boolean }[] {
  if (!apiKeyRef) return [];
  const labelMap: Record<string, string> = {
    razorpay_id: "Key ID",
    razorpay_secret: "Key Secret",
    email_host: "SMTP Host",
    email_port: "SMTP Port",
    email_user: "Username / Email",
    email_pass: "Password",
    openai_api_key: "API Key",
    gemini_api_key: "API Key",
    openrouter_api_key: "OPENROUTER_API_KEY",
    cloudinary_cloud_name: "Cloud Name",
    cloudinary_api_key: "API Key",
    cloudinary_api_secret: "API Secret",
  };
  const secretKeys = new Set([
    "razorpay_secret", "email_pass", "openai_api_key", "gemini_api_key",
    "openrouter_api_key", "cloudinary_api_key", "cloudinary_api_secret",
  ]);
  return apiKeyRef.split(",").map((k) => {
    const key = k.trim();
    return { key, label: labelMap[key] ?? key, isSecret: secretKeys.has(key) };
  });
}

// Category-based accent color for cards
const SLUG_ACCENT: Record<string, { bar: string; icon: string; badge: string }> = {
  razorpay:   { bar: "from-[#4635B1] to-[#6c55e8]", icon: "bg-[#4635B1]/10 border-[#4635B1]/20", badge: "text-[#4635B1] bg-[#4635B1]/10 border-[#4635B1]/20" },
  openai:     { bar: "from-[#10a37f] to-[#2FDD92]",  icon: "bg-[#2FDD92]/10 border-[#2FDD92]/20",  badge: "text-[#0d8f6b] bg-[#2FDD92]/10 border-[#2FDD92]/20" },
  gemini:     { bar: "from-[#4285F4] to-[#9B72CB]",  icon: "bg-blue-500/10 border-blue-500/20",    badge: "text-blue-700 bg-blue-50 border-blue-200" },
  hostinger:  { bar: "from-[#673AB7] to-[#4635B1]",  icon: "bg-purple-500/10 border-purple-500/20",badge: "text-purple-700 bg-purple-50 border-purple-200" },
  smtp:       { bar: "from-[#F59E0B] to-[#EF4444]",  icon: "bg-amber-500/10 border-amber-500/20",  badge: "text-amber-700 bg-amber-50 border-amber-200" },
  cloudinary: { bar: "from-[#3448C5] to-[#00D084]",  icon: "bg-sky-500/10 border-sky-500/20",      badge: "text-sky-700 bg-sky-50 border-sky-200" },
  openrouter: { bar: "from-[#2FDD92] to-[#00D084]",  icon: "bg-[#2FDD92]/10 border-[#2FDD92]/20", badge: "text-[#0d8f6b] bg-[#2FDD92]/10 border-[#2FDD92]/20" },
};
const DEFAULT_ACCENT = { bar: "from-[#4635B1] to-[#2FDD92]", icon: "bg-slate-100 border-slate-200", badge: "text-slate-600 bg-slate-100 border-slate-200" };

// ─── Integration Card ────────────────────────────────────────────────────────

function IntegrationCard({
  integration,
  onConfigure,
  onToggle,
  isTogglingId,
}: {
  integration: Integration;
  onConfigure: (i: Integration) => void;
  onToggle: (id: string) => void;
  isTogglingId: string | null;
}) {
  const accent = SLUG_ACCENT[integration.slug] ?? DEFAULT_ACCENT;
  const isToggling = isTogglingId === integration.id;
  const hasSecrets = !!integration.apiKeyRef;

  return (
    <div className="group relative flex flex-col rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#4635B1]/30 overflow-hidden">
      {/* Brand color top bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${accent.bar}`} />

      <div className="flex flex-col flex-1 gap-4 p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl border ${accent.icon} shadow-inner flex-shrink-0`}>
              {integration.icon || "🔌"}
            </div>
            <div>
              <h3 className="font-semibold text-[15px] text-[#1E293B] leading-tight font-heading">
                {integration.name}
              </h3>
              {integration.dashboardUrl && (
                <a
                  href={integration.dashboardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#64748B] hover:text-[#4635B1] transition-colors mt-0.5 inline-flex items-center gap-1"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  Open Dashboard
                </a>
              )}
            </div>
          </div>

          {/* Toggle */}
          <button
            onClick={() => onToggle(integration.id)}
            disabled={isToggling}
            title={integration.isActive ? "Disable integration" : "Enable integration"}
            className={`relative flex-shrink-0 h-6 w-11 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#4635B1]/40 focus:ring-offset-1 ${
              integration.isActive ? "bg-[#4635B1]" : "bg-[#E2E8F0]"
            } ${isToggling ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:opacity-90"}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
                integration.isActive ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Description */}
        <p className="text-sm text-[#64748B] leading-relaxed flex-1">
          {integration.description || "No description available."}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
          {/* Status badge */}
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border ${
            integration.isActive
              ? "text-[#0d8f6b] bg-[#EAFCF4] border-[#2FDD92]/30"
              : "text-[#64748B] bg-[#F1F5F9] border-[#E2E8F0]"
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${integration.isActive ? "bg-[#2FDD92]" : "bg-[#94A3B8]"}`} />
            {integration.isActive ? "Active" : "Inactive"}
          </span>

          {/* Configure button */}
          {hasSecrets && (
            <button
              onClick={() => onConfigure(integration)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4635B1] hover:text-white bg-[#ECEAF9] hover:bg-[#4635B1] border border-[#4635B1]/20 hover:border-[#4635B1] px-3 py-1.5 rounded-lg transition-all duration-200"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
              Configure
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Config Modal ────────────────────────────────────────────────────────────

function ConfigModal({
  integration,
  isOpen,
  onClose,
}: {
  integration: Integration | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const accent = integration ? (SLUG_ACCENT[integration.slug] ?? DEFAULT_ACCENT) : DEFAULT_ACCENT;

  useEffect(() => {
    if (!integration || !isOpen) return;
    setLoading(true);
    integrationsService
      .getSecrets(integration.slug)
      .then((data) => setValues(data))
      .catch(() => toast.error("Failed to load secrets"))
      .finally(() => setLoading(false));
  }, [integration, isOpen]);

  const handleSave = async () => {
    if (!integration) return;
    setSaving(true);
    try {
      const result = await integrationsService.updateSecrets(integration.slug, values);
      toast.success(result.message);
      onClose();
    } catch {
      toast.error("Failed to save secrets");
    } finally {
      setSaving(false);
    }
  };

  const fields = getSecretFields(integration?.apiKeyRef);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white border border-[#E2E8F0] text-[#1E293B] max-w-md shadow-2xl p-0 overflow-hidden rounded-2xl">
        {/* Colored header bar */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${accent.bar}`} />

        <div className="p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="flex items-center gap-2.5 text-lg font-bold text-[#1E293B] font-heading">
              <span className="text-2xl">{integration?.icon}</span>
              Configure {integration?.name}
            </DialogTitle>
            <DialogDescription className="text-[#64748B] text-sm mt-1">
              Secrets are encrypted at rest. Leave a field blank to keep the existing value unchanged.
            </DialogDescription>
          </DialogHeader>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="h-7 w-7 rounded-full border-2 border-[#4635B1] border-t-transparent animate-spin" />
              <p className="text-sm text-[#64748B]">Loading secrets…</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {fields.map(({ key, label, isSecret }) => (
                <div key={key} className="space-y-1.5">
                  <Label htmlFor={key} className="text-[#1E293B] text-sm font-semibold">
                    {label}
                    {isSecret && (
                      <span className="ml-2 text-xs font-normal text-[#64748B] bg-[#F1F5F9] px-1.5 py-0.5 rounded border border-[#E2E8F0]">
                        encrypted
                      </span>
                    )}
                  </Label>
                  <Input
                    id={key}
                    type={isSecret ? "password" : "text"}
                    value={values[key] ?? ""}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder={isSecret ? "••••••••••••••••" : `Enter ${label.toLowerCase()}`}
                    className="bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#4635B1] focus:ring-1 focus:ring-[#4635B1]/30 rounded-lg"
                  />
                </div>
              ))}

              <div className="flex justify-end gap-2 mt-2 pt-4 border-t border-[#F1F5F9]">
                <Button
                  variant="ghost"
                  onClick={onClose}
                  className="text-[#64748B] hover:text-[#1E293B] hover:bg-[#F1F5F9] rounded-lg"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-[#4635B1] hover:bg-[#372a8e] text-white font-semibold px-5 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    "Save Secrets"
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
      <div className="h-1 w-full bg-gradient-to-r from-[#ECEAF9] to-[#EAFCF4]" />
      <div className="p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl skeleton" />
          <div className="flex flex-col gap-1.5 flex-1">
            <div className="h-4 w-2/3 rounded skeleton" />
            <div className="h-3 w-1/2 rounded skeleton" />
          </div>
        </div>
        <div className="h-3 w-full rounded skeleton" />
        <div className="h-3 w-4/5 rounded skeleton" />
        <div className="flex justify-between pt-2 border-t border-[#F1F5F9]">
          <div className="h-6 w-16 rounded-full skeleton" />
          <div className="h-7 w-24 rounded-lg skeleton" />
        </div>
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTogglingId, setIsTogglingId] = useState<string | null>(null);

  const fetchIntegrations = useCallback(async () => {
    try {
      const data = await integrationsService.getIntegrations();
      setIntegrations(data);
    } catch {
      toast.error("Failed to load integrations", {
        description: "Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIntegrations();
  }, [fetchIntegrations]);

  const handleToggle = async (id: string) => {
    setIsTogglingId(id);
    try {
      const updated = await integrationsService.toggleActive(id);
      setIntegrations((prev) =>
        prev.map((i) => (i.id === id ? { ...i, isActive: updated.isActive } : i))
      );
      toast.success(
        updated.isActive ? "Integration enabled" : "Integration disabled",
        { description: updated.isActive ? "The service is now active." : "The service has been paused." }
      );
    } catch {
      toast.error("Failed to toggle integration");
    } finally {
      setIsTogglingId(null);
    }
  };

  const handleConfigure = (integration: Integration) => {
    setSelectedIntegration(integration);
    setIsModalOpen(true);
  };

  const activeCount = integrations.filter((i) => i.isActive).length;
  const configuredCount = integrations.filter((i) => i.apiKeyRef).length;

  return (
    <>
      <Toaster position="top-right" richColors />

      {/* Subtle mesh background */}
      <div className="min-h-screen mesh-bg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* ── Page Header ── */}
          <div className="mb-8">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-[#64748B] mb-3">
              <span>Admin</span>
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="9 18 15 12 9 6"/></svg>
              <span className="text-[#4635B1] font-medium">Integrations</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-[#1E293B] font-heading tracking-tight">
                  Integration Management
                </h1>
                <p className="text-[#64748B] text-sm mt-1">
                  Connect and configure external services that power EduWala.
                </p>
              </div>

              {/* Stats pills */}
              <div className="flex items-center gap-3">
                <div className="content-card !p-3 !pt-3 text-center min-w-[72px]" style={{ borderTop: "4px solid #4635B1" }}>
                  <p className="text-xl font-extrabold text-[#4635B1]">{loading ? "—" : activeCount}</p>
                  <p className="text-[11px] text-[#64748B] font-medium mt-0.5">Active</p>
                </div>
                <div className="content-card !p-3 !pt-3 text-center min-w-[72px]" style={{ borderTop: "4px solid #2FDD92" }}>
                  <p className="text-xl font-extrabold text-[#0d8f6b]">{loading ? "—" : integrations.length}</p>
                  <p className="text-[11px] text-[#64748B] font-medium mt-0.5">Total</p>
                </div>
                <div className="content-card !p-3 !pt-3 text-center min-w-[72px]" style={{ borderTop: "4px solid #00D084" }}>
                  <p className="text-xl font-extrabold text-[#0d8f6b]">{loading ? "—" : configuredCount}</p>
                  <p className="text-[11px] text-[#64748B] font-medium mt-0.5">Configurable</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Info Banner ── */}
          <div className="mb-6 flex items-start gap-3 bg-[#ECEAF9] border border-[#4635B1]/20 rounded-xl px-4 py-3">
            <svg className="w-5 h-5 text-[#4635B1] flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <p className="text-sm text-[#4635B1]">
              All secrets are stored <strong>encrypted at rest</strong>. Use the{" "}
              <strong>Configure</strong> button on each card to set or update API keys and credentials.
            </p>
          </div>

          {/* ── Grid ── */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : integrations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
              <div className="h-20 w-20 rounded-2xl bg-[#ECEAF9] flex items-center justify-center text-4xl shadow-inner">
                🔌
              </div>
              <div>
                <p className="text-[#1E293B] font-semibold text-lg">No integrations found</p>
                <p className="text-[#64748B] text-sm mt-1 max-w-xs">
                  Integrations are seeded automatically on server start. Ensure the backend is running.
                </p>
              </div>
              <button
                onClick={fetchIntegrations}
                className="btn-primary text-sm px-5 py-2.5 rounded-xl"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 animate-fade-in-up">
              {integrations.map((integration) => (
                <IntegrationCard
                  key={integration.id}
                  integration={integration}
                  onConfigure={handleConfigure}
                  onToggle={handleToggle}
                  isTogglingId={isTogglingId}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Config Modal */}
      <ConfigModal
        integration={selectedIntegration}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedIntegration(null);
        }}
      />
    </>
  );
}