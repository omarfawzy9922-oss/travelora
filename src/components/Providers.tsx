"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { api, type User } from "@/services/api";

/* ═══════════════ TOASTS ═══════════════ */
type Toast = { id: number; type: "success" | "error" | "info"; message: string };
const ToastCtx = createContext<{ push: (type: Toast["type"], message: string) => void }>({ push: () => {} });
export const useToast = () => useContext(ToastCtx);

const toastStyle = {
  success: { icon: CheckCircle2, bar: "bg-emerald-500" },
  error: { icon: AlertCircle, bar: "bg-rose-500" },
  info: { icon: Info, bar: "bg-sky" },
};

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const push = useCallback((type: Toast["type"], message: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t.slice(-3), { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[200] flex w-[min(92vw,380px)] flex-col gap-2.5">
        <AnimatePresence>
          {toasts.map((t) => {
            const S = toastStyle[t.type];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, transition: { duration: 0.25 } }}
                className="relative flex items-start gap-3 overflow-hidden rounded-2xl bg-ink px-4 py-3.5 text-white shadow-luxe"
              >
                <span className={`absolute left-0 top-0 h-full w-1 ${S.bar}`} />
                <S.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <p className="flex-1 text-sm leading-snug text-white/90">{t.message}</p>
                <button
                  onClick={() => setToasts((s) => s.filter((x) => x.id !== t.id))}
                  className="rounded-full p-0.5 text-white/50 transition hover:bg-white/10 hover:text-white"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ═══════════════ AUTH ═══════════════ */
type AuthCtx = {
  user: User | null;
  loading: boolean;
  favoriteIds: Set<number>;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { name: string; email: string; phone: string; password: string; confirmPassword: string }) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  updateUser: (u: User) => void;
  toggleFavorite: (tourId: number) => Promise<boolean>;
};
const AuthContext = createContext<AuthCtx | null>(null);
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside Providers");
  return ctx;
};

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      const fav = await api.get("/favorites?ids=1").catch(() => null);
      setFavoriteIds(new Set(fav?.data?.ids ?? []));
    } catch {
      setUser(null);
      setFavoriteIds(new Set());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
    const fav = await api.get("/favorites?ids=1").catch(() => null);
    setFavoriteIds(new Set(fav?.data?.ids ?? []));
    return data.user as User;
  }, []);

  const register = useCallback(async (payload: { name: string; email: string; phone: string; password: string; confirmPassword: string }) => {
    const { data } = await api.post("/auth/register", payload);
    setUser(data.user);
    return data.user as User;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout").catch(() => null);
    setUser(null);
    setFavoriteIds(new Set());
  }, []);

  const toggleFavorite = useCallback(async (tourId: number) => {
    const { data } = await api.post("/favorites", { tourId });
    setFavoriteIds((s) => {
      const next = new Set(s);
      if (data.favorited) next.add(tourId); else next.delete(tourId);
      return next;
    });
    return data.favorited as boolean;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, favoriteIds, login, register, logout, refresh, updateUser: setUser, toggleFavorite }}>
      {children}
    </AuthContext.Provider>
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  );
}
