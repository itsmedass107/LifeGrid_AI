import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, UserPlus, Power } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { GlassPanel, SectionHeading } from "@/components/ui/GlassPanel";
import { LoadingSkeleton } from "@/components/ui/StatCard";
import { fetchUsers, updateUserRole, toggleUserActive, fetchAuditLogs, createUser, fetchSystemHealth } from "@/api/resources";
import type { UserRole } from "@/types";
import { format } from "date-fns";

export default function AdminConsolePage() {
  const queryClient = useQueryClient();
  const { data: users, isLoading: usersLoading } = useQuery({ queryKey: ["admin-users"], queryFn: fetchUsers });
  const { data: logs, isLoading: logsLoading } = useQuery({ queryKey: ["audit-logs"], queryFn: () => fetchAuditLogs(50) });
  const { data: health } = useQuery({ queryKey: ["system-health"], queryFn: fetchSystemHealth, refetchInterval: 8000 });

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ full_name: "", email: "", password: "", role: "viewer" as UserRole });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleRoleChange(userId: number, role: UserRole) {
    await updateUserRole(userId, role);
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  }

  async function handleToggleActive(userId: number) {
    await toggleUserActive(userId);
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  }

  async function handleCreateUser() {
    setFormError(null);
    if (!newUser.full_name || !newUser.email || !newUser.password) {
      setFormError("All fields are required.");
      return;
    }
    setCreating(true);
    try {
      await createUser(newUser);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setShowAddUser(false);
      setNewUser({ full_name: "", email: "", password: "", role: "viewer" });
    } catch (err: any) {
      setFormError(err?.response?.data?.detail ?? "Failed to create user.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell title="Admin Console">
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <DiagChip label="API" status={health?.api_status} />
          <DiagChip label="Database" status={health?.database_status} />
          <DiagChip label="Edge AI" status={health?.edge_ai_status} />
          <DiagChip label="Cloud Sync" status={health?.cloud_sync_status} />
        </div>

        <GlassPanel>
          <SectionHeading
            title="User Management"
            subtitle="Roles, permissions, and account status"
            action={
              <button
                onClick={() => setShowAddUser((v) => !v)}
                className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-accent-blue hover:bg-accent-blue-soft transition-colors"
              >
                <UserPlus size={13} /> Add user
              </button>
            }
          />

          {showAddUser && (
            <div className="glass-card p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
              <input placeholder="Full name" value={newUser.full_name} onChange={(e) => setNewUser((u) => ({ ...u, full_name: e.target.value }))}
                className="bg-base-800 border border-border-subtle rounded-lg px-3 py-2 text-sm outline-none focus:border-accent-blue" />
              <input placeholder="Email" value={newUser.email} onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
                className="bg-base-800 border border-border-subtle rounded-lg px-3 py-2 text-sm outline-none focus:border-accent-blue" />
              <input placeholder="Password" type="password" value={newUser.password} onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
                className="bg-base-800 border border-border-subtle rounded-lg px-3 py-2 text-sm outline-none focus:border-accent-blue" />
              <select value={newUser.role} onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value as UserRole }))}
                className="bg-base-800 border border-border-subtle rounded-lg px-3 py-2 text-sm outline-none focus:border-accent-blue">
                <option value="viewer">Viewer</option>
                <option value="operator">Operator</option>
                <option value="admin">Admin</option>
              </select>
              {formError && <p className="text-xs text-accent-red md:col-span-4">{formError}</p>}
              <button onClick={handleCreateUser} disabled={creating} className="md:col-span-4 bg-accent-blue hover:bg-accent-blue-soft transition-colors rounded-lg py-2 text-sm font-medium disabled:opacity-60">
                {creating ? "Creating…" : "Create account"}
              </button>
            </div>
          )}

          {usersLoading ? (
            <LoadingSkeleton className="h-40" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-text-muted uppercase tracking-wide">
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Email</th>
                    <th className="pb-2 font-medium">Role</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users?.map((u) => (
                    <tr key={u.id} className="border-t border-border-subtle">
                      <td className="py-2.5">{u.full_name}</td>
                      <td className="py-2.5 text-text-secondary">{u.email}</td>
                      <td className="py-2.5">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                          className="bg-base-800 border border-border-subtle rounded-md px-2 py-1 text-xs outline-none capitalize"
                        >
                          <option value="viewer">Viewer</option>
                          <option value="operator">Operator</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-2.5">
                        <span className={u.is_active ? "text-accent-teal text-xs" : "text-text-muted text-xs"}>
                          {u.is_active ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button onClick={() => handleToggleActive(u.id)} className="text-xs text-text-muted hover:text-accent-red flex items-center gap-1 ml-auto">
                          <Power size={12} /> {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="Audit Logs" subtitle="Full trace of administrative and security-relevant actions" />
          {logsLoading ? (
            <LoadingSkeleton className="h-40" />
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {logs?.map((log) => (
                <div key={log.id} className="flex items-center justify-between text-xs py-2 border-b border-border-subtle last:border-0">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={13} className="text-accent-blue-soft" />
                    <span className="font-medium">{log.actor_name}</span>
                    <span className="text-text-muted">{log.action}</span>
                  </div>
                  <span className="text-text-muted font-mono">{format(new Date(log.created_at), "MMM d, HH:mm")}</span>
                </div>
              ))}
            </div>
          )}
        </GlassPanel>
      </div>
    </AppShell>
  );
}

function DiagChip({ label, status }: { label: string; status?: string }) {
  return (
    <div className="glass-card px-4 py-3 flex items-center justify-between">
      <span className="text-xs text-text-muted">{label}</span>
      <span className="text-xs font-medium text-accent-teal capitalize">{status ?? "…"}</span>
    </div>
  );
}
