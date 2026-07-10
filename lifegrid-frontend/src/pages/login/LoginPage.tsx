import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Loader2, AlertCircle, X, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { loginRequest, forgotPasswordRequest } from "@/api/auth";
import { useAuthStore } from "@/store/authStore";

interface LoginForm {
  email: string;
  password: string;
}

const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@lifegrid.ai", password: "Admin@123" },
  { role: "Operator", email: "operator@lifegrid.ai", password: "Operator@123" },
  { role: "Viewer", email: "viewer@lifegrid.ai", password: "Viewer@123" },
];

// Deterministic particle field: fixed seed so it doesn't reshuffle on every
// re-render, purely decorative, no effect on auth logic.
function useParticles(count: number) {
  return useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: (i * 37) % 100,
        top: (i * 53) % 100,
        size: 1 + (i % 3),
        delay: (i % 10) * 0.4,
        duration: 8 + (i % 6),
      })),
    [count]
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<LoginForm>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const particles = useParticles(28);

  async function onSubmit(data: LoginForm) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await loginRequest(data.email, data.password);
      setSession(res.access_token, res.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(email: string, password: string) {
    setValue("email", email);
    setValue("password", password);
  }

  async function handleForgotSubmit() {
    setForgotMessage(null);
    try {
      const res = await forgotPasswordRequest(forgotEmail);
      setForgotMessage(res.message);
    } catch {
      setForgotMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-950 relative overflow-hidden px-4">
      {/* Engineering grid backdrop */}
      <div className="absolute inset-0 grid-backdrop opacity-60" />

      {/* Ambient embers / particle field */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full bg-accent-cyan/40"
            style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
            animate={{ opacity: [0.1, 0.6, 0.1], y: [0, -18, 0] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Deep glow field */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/4 w-[560px] h-[560px] rounded-full bg-accent-blue/15 blur-[130px]" />
        <div className="absolute -bottom-40 right-1/4 w-[560px] h-[560px] rounded-full bg-accent-cyan/10 blur-[130px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-accent-blue/[0.06] animate-spin-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full border border-dashed border-accent-cyan/[0.06] animate-spin-reverse-slow" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-5">
            <motion.div
              className="absolute inset-0 rounded-2xl bg-accent-blue/40 blur-xl"
              animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shadow-glow-blue">
              <Activity size={26} className="text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-display font-semibold text-glow-cyan">LifeGrid AI</h1>
          <p className="text-sm text-text-muted mt-1 tracking-wide">Edge AI Emergency Intelligence Platform</p>
          <div className="flex items-center gap-1.5 mt-3 text-[10px] text-accent-teal">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-teal animate-pulse-slow" />
            All systems operational
          </div>
        </div>

        <div className="glass-panel p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-text-secondary mb-1.5 block">Email</label>
              <input
                type="email"
                autoComplete="username"
                className="w-full bg-base-800/80 border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent-blue focus:shadow-glow-blue transition-all"
                placeholder="you@lifegrid.ai"
                {...register("email", { required: "Email is required" })}
              />
              {errors.email && <p className="text-xs text-accent-red mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-text-secondary mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="w-full bg-base-800/80 border border-border-subtle rounded-lg px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-accent-blue focus:shadow-glow-blue transition-all"
                  placeholder="••••••••"
                  {...register("password", { required: "Password is required" })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent-cyan transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-accent-red mt-1">{errors.password.message}</p>}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-xs text-accent-red bg-accent-red/10 border border-accent-red/30 rounded-lg px-3 py-2"
              >
                <AlertCircle size={14} />
                {error}
              </motion.div>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-border-strong accent-accent-blue"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs text-accent-blue-soft hover:text-accent-cyan hover:underline transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-accent-blue to-accent-blue-soft hover:shadow-glow-blue transition-all rounded-lg py-2.5 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              Sign in
            </motion.button>
          </form>
        </div>

        <div className="glass-card mt-4 p-4">
          <div className="flex items-center gap-1.5 mb-2.5 text-text-muted">
            <ShieldCheck size={12} />
            <p className="text-xs">Demo accounts (role-based access)</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                onClick={() => fillDemo(acc.email, acc.password)}
                className="text-xs px-2 py-2 rounded-lg border border-border-subtle hover:border-accent-blue/40 hover:bg-accent-blue/5 hover:text-accent-cyan transition-colors"
              >
                {acc.role}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {forgotOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="glass-panel p-6 w-full max-w-sm relative"
            >
              <button onClick={() => { setForgotOpen(false); setForgotMessage(null); }} className="absolute top-4 right-4 text-text-muted hover:text-text-primary">
                <X size={18} />
              </button>
              <h3 className="font-display font-semibold mb-1">Reset password</h3>
              <p className="text-xs text-text-muted mb-4">Enter your account email and we'll send reset instructions.</p>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@lifegrid.ai"
                className="w-full bg-base-800/80 border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent-blue transition-colors mb-3"
              />
              {forgotMessage && <p className="text-xs text-accent-teal mb-3">{forgotMessage}</p>}
              <button
                onClick={handleForgotSubmit}
                className="w-full bg-accent-blue hover:bg-accent-blue-soft transition-colors rounded-lg py-2.5 text-sm font-medium"
              >
                Send reset link
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
