"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Trash2, ShieldCheck, User as UserIcon } from "lucide-react";
import { api, fmtMoney, fmtDate } from "@/services/api";
import { Spinner, EmptyState, Modal, Button } from "@/components/ui";
import { useAuth, useToast } from "@/components/Providers";

type AdminUser = {
  id: number; name: string; email: string; phone: string | null; role: string;
  country: string | null; createdAt: string; bookingsCount: number; totalSpent: number;
};

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const { push } = useToast();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [q, setQ] = useState("");
  const [deleting, setDeleting] = useState<AdminUser | null>(null);

  const load = useCallback(() => {
    api.get("/users", { params: { q: q || undefined } })
      .then((r) => setUsers(r.data.users)).catch(() => setUsers([]));
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const changeRole = async (u: AdminUser, role: string) => {
    try {
      await api.patch(`/users/${u.id}`, { role });
      push("success", `${u.name} is now ${role}.`);
      load();
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Could not change role.");
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/users/${deleting.id}`);
      push("success", `${deleting.name} deleted.`);
      setDeleting(null);
      load();
    } catch (err: unknown) {
      push("error", (err as { friendlyMessage?: string }).friendlyMessage || "Could not delete user.");
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-slate-400">People</p>
        <h1 className="font-display text-4xl font-medium">Users</h1>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" className="field-input rounded-full !pl-11" />
      </div>

      {users === null ? <Spinner /> : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="overflow-hidden rounded-[26px] bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-cream/60 text-left text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  <th className="px-5 py-3.5">User</th><th className="px-5 py-3.5">Country</th>
                  <th className="px-5 py-3.5">Bookings</th><th className="px-5 py-3.5">Total spent</th>
                  <th className="px-5 py-3.5">Joined</th><th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-50 transition hover:bg-cream/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-semibold text-gold">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-extrabold">{u.name}{u.id === me?.id && <span className="ml-2 text-[10px] font-bold text-slate-400">(you)</span>}</p>
                          <p className="truncate text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{u.country || "—"}</td>
                    <td className="px-5 py-3 text-center font-bold">{u.bookingsCount}</td>
                    <td className="px-5 py-3 font-extrabold text-emerald-600">{fmtMoney(u.totalSpent)}</td>
                    <td className="px-5 py-3 text-slate-500">{fmtDate(u.createdAt)}</td>
                    <td className="px-5 py-3">
                      <button onClick={() => changeRole(u, u.role === "admin" ? "user" : "admin")} disabled={u.id === me?.id}
                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold capitalize transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          u.role === "admin" ? "bg-gold/20 text-[#a67c10] hover:bg-gold hover:text-ink" : "bg-primary/8 text-primary hover:bg-primary hover:text-white"
                        }`}>
                        {u.role === "admin" ? <ShieldCheck className="h-3.5 w-3.5" /> : <UserIcon className="h-3.5 w-3.5" />}
                        {u.role}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => setDeleting(u)} disabled={u.id === me?.id} aria-label="Delete user"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-500 transition hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        <div className="text-center">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-500"><Trash2 className="h-7 w-7" /></span>
          <h3 className="font-display text-2xl font-medium">Delete this user?</h3>
          <p className="mt-2 text-sm text-slate-500">{deleting?.name} ({deleting?.email}) and all their bookings will be removed permanently.</p>
          <div className="mt-7 flex justify-center gap-3">
            <Button onClick={() => setDeleting(null)} variant="outline">Cancel</Button>
            <button onClick={remove} className="rounded-full bg-rose-500 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-rose-600">Yes, delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
