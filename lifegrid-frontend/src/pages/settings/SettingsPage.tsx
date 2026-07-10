import { useState } from "react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, SectionHeading } from "@/components/ui/GlassPanel";
import { useAuthStore } from "@/store/authStore";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-10 h-5.5 rounded-full transition-colors relative ${checked ? "bg-accent-blue" : "bg-white/10"}`}
      style={{ height: 22, width: 40 }}
    >
      <span
        className="absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform"
        style={{ height: 18, width: 18, transform: checked ? "translateX(20px)" : "translateX(2px)" }}
      />
    </button>
  );
}

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [notifications, setNotifications] = useState({ critical: true, high: true, medium: false, low: false, email: true });
  const [aiSettings, setAiSettings] = useState({ autoIncidentCreation: true, threatThreshold: 25 });
  const [language, setLanguage] = useState("en");

  return (
    <AppShell title="Settings">
      <div className="space-y-6 max-w-3xl">
        <GlassPanel>
          <SectionHeading title="Profile" />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-xs text-text-muted mb-1">Full Name</p><p>{user?.full_name}</p></div>
            <div><p className="text-xs text-text-muted mb-1">Email</p><p>{user?.email}</p></div>
            <div><p className="text-xs text-text-muted mb-1">Role</p><p className="capitalize">{user?.role}</p></div>
            <div><p className="text-xs text-text-muted mb-1">Account Status</p><p className="text-accent-teal">{user?.is_active ? "Active" : "Inactive"}</p></div>
          </div>
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="Notifications" subtitle="Choose which incident severities trigger alerts" />
          <div className="space-y-3">
            {(["critical", "high", "medium", "low"] as const).map((level) => (
              <div key={level} className="flex items-center justify-between">
                <span className="text-sm capitalize">{level} severity alerts</span>
                <Toggle checked={notifications[level]} onChange={(v) => setNotifications((n) => ({ ...n, [level]: v }))} />
              </div>
            ))}
            <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
              <span className="text-sm">Email notifications</span>
              <Toggle checked={notifications.email} onChange={(v) => setNotifications((n) => ({ ...n, email: v }))} />
            </div>
          </div>
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="AI Engine" subtitle="Tune how the fusion engine escalates events" />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Auto-create incidents from AI detections</span>
              <Toggle checked={aiSettings.autoIncidentCreation} onChange={(v) => setAiSettings((s) => ({ ...s, autoIncidentCreation: v }))} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Minimum threat score to flag</span>
                <span className="text-xs font-mono text-accent-blue-soft">{aiSettings.threatThreshold}</span>
              </div>
              <input
                type="range" min={0} max={100} value={aiSettings.threatThreshold}
                onChange={(e) => setAiSettings((s) => ({ ...s, threatThreshold: Number(e.target.value) }))}
                className="w-full accent-accent-blue"
              />
            </div>
          </div>
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="Language & Region" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-base-800 border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent-blue transition-colors"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="es">Español</option>
          </select>
        </GlassPanel>
      </div>
    </AppShell>
  );
}
