import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Wifi, WifiOff, LogOut, ChevronDown, Cpu, Cloud, Radio, Clock } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useRealtimeStore } from "@/store/realtimeStore";
import { logoutRequest } from "@/api/auth";
import { fetchSystemHealth } from "@/api/resources";

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function StatusPill({ icon, label, ok }: { icon: ReactNode; label: string; ok: boolean }) {
  return (
    <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border-subtle bg-white/[0.02] text-[11px]">
      <span className={ok ? "text-accent-teal" : "text-text-muted"}>{icon}</span>
      <span className="text-text-muted">{label}</span>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-accent-teal animate-pulse-slow" : "bg-text-muted"}`} />
    </div>
  );
}

export function Topbar({ title }: { title: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const connected = useRealtimeStore((s) => s.connected);
  const navigate = useNavigate();
  const now = useClock();

  const { data: health } = useQuery({
    queryKey: ["system-health-topbar"],
    queryFn: fetchSystemHealth,
    refetchInterval: 10000,
  });

  async function handleLogout() {
    try {
      await logoutRequest();
    } catch {
      // proceed with local logout regardless
    }
    logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-20 h-16 flex items-center justify-between px-8 border-b border-border-subtle bg-base-950/70 backdrop-blur-xl">
      <div>
        <h1 className="text-base font-display font-semibold text-text-primary text-glow-cyan">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <StatusPill icon={<Cpu size={12} />} label="Edge AI" ok={health?.edge_ai_status === "operational"} />
        <StatusPill icon={<Cloud size={12} />} label="Cloud" ok={health?.cloud_sync_status === "operational"} />
        <StatusPill icon={<Radio size={12} />} label="Qualcomm Engine" ok={!!health} />

        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border-subtle bg-white/[0.02] text-[11px] font-mono text-text-secondary">
          <Clock size={12} className="text-accent-cyan" />
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </div>

        <div className="flex items-center gap-1.5 text-xs pl-1">
          {connected ? (
            <>
              <Wifi size={15} className="text-accent-teal" />
              <span className="text-accent-teal font-medium hidden sm:inline">Live</span>
            </>
          ) : (
            <>
              <WifiOff size={15} className="text-text-muted" />
              <span className="text-text-muted hidden sm:inline">Reconnecting…</span>
            </>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center text-xs font-semibold text-white shadow-glow-blue">
              {user?.full_name?.charAt(0) ?? "?"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-medium leading-none">{user?.full_name}</p>
              <p className="text-[10px] text-text-muted mt-0.5 capitalize">{user?.role}</p>
            </div>
            <ChevronDown size={14} className="text-text-muted" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-44 glass-panel p-1.5 z-30"
              >
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-accent-red hover:bg-accent-red/10 transition-colors"
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
