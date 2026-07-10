import { useState, type ComponentType } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Siren, Cpu, Building2, LineChart,
  History, Settings, ShieldCheck, Activity, ChevronsLeft, ChevronsRight,
} from "lucide-react";
import clsx from "clsx";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/types";

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  roles?: UserRole[];
}

const OPERATIONS_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Mission Control", icon: LayoutDashboard },
  { to: "/incidents", label: "Incident Center", icon: Siren },
  { to: "/devices", label: "Device Center", icon: Cpu },
  { to: "/digital-twin", label: "Digital Twin", icon: Building2 },
];

const INTELLIGENCE_ITEMS: NavItem[] = [
  { to: "/analytics", label: "Analytics", icon: LineChart },
  { to: "/history", label: "History", icon: History },
];

const SYSTEM_ITEMS: NavItem[] = [
  { to: "/admin", label: "Admin Console", icon: ShieldCheck, roles: ["admin"] },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const role = useAuthStore((s) => s.user?.role);
  const [collapsed, setCollapsed] = useState(false);

  const groups = [
    { label: "Operations", items: OPERATIONS_ITEMS },
    { label: "Intelligence", items: INTELLIGENCE_ITEMS },
    { label: "System", items: SYSTEM_ITEMS.filter((item) => !item.roles || (role && item.roles.includes(role))) },
  ];

  return (
    <motion.aside
      animate={{ width: collapsed ? 84 : 264 }}
      transition={{ duration: 0.28, ease: "easeInOut" }}
      className="shrink-0 h-screen sticky top-0 z-30 flex flex-col p-3"
    >
      <div className="flex-1 flex flex-col rounded-2xl border border-border-subtle bg-base-950/85 backdrop-blur-xl shadow-glass overflow-hidden relative">
        {/* ambient top glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-32 bg-accent-blue/20 blur-[60px] rounded-full pointer-events-none" />

        <div className="flex items-center gap-3 px-5 py-6 relative">
          <motion.div
            animate={{ rotate: [0, 3, -3, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="w-9 h-9 shrink-0 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shadow-glow-blue"
          >
            <Activity size={18} className="text-white" />
          </motion.div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <p className="font-display font-semibold text-sm leading-none text-glow-cyan">LifeGrid AI</p>
                <p className="text-[10px] text-text-muted mt-1 tracking-widest">EDGE AI PLATFORM</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-2.5 py-1 space-y-5 overflow-y-auto overflow-x-hidden">
          {groups.map((group) => group.items.length > 0 && (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] uppercase tracking-widest text-text-muted/70 font-medium">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink key={item.to} to={item.to}>
                    {({ isActive }) => (
                      <div
                        className={clsx(
                          "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
                          isActive
                            ? "text-accent-cyan"
                            : "text-text-secondary hover:bg-white/[0.04] hover:text-text-primary"
                        )}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="sidebar-active-glow"
                            className="absolute inset-0 rounded-lg bg-accent-blue/15 border border-accent-blue/30 shadow-glow-blue"
                            transition={{ type: "spring", stiffness: 400, damping: 32 }}
                          />
                        )}
                        <item.icon
                          size={17}
                          className={clsx("relative shrink-0 transition-transform duration-300", isActive && "drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]", "group-hover:scale-110")}
                        />
                        {!collapsed && <span className="relative whitespace-nowrap">{item.label}</span>}
                      </div>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 space-y-2">
          {!collapsed && (
            <div className="glass-card px-3 py-2.5 flex items-center gap-2 !bg-accent-teal/[0.06] border-accent-teal/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping-slow absolute inline-flex h-full w-full rounded-full bg-accent-teal opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-teal" />
              </span>
              <span className="text-xs text-text-muted">Edge AI Engine Active</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-text-muted hover:text-accent-cyan hover:bg-white/[0.04] transition-colors text-xs"
          >
            {collapsed ? <ChevronsRight size={15} /> : <ChevronsLeft size={15} />}
            {!collapsed && "Collapse"}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
