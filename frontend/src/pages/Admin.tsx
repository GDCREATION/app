import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Show, UserButton, useClerk } from "@clerk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Home, Inbox, Layers, LayoutDashboard, Loader2, LogOut, Package, ShieldX, Store, Users } from "lucide-react";
import { CategoriesAdmin } from "@/components/admin/CategoriesAdmin";
import { EnquiriesAdmin } from "@/components/admin/EnquiriesAdmin";
import { Overview } from "@/components/admin/Overview";
import { ProductsAdmin } from "@/components/admin/ProductsAdmin";
import { SettingsAdmin } from "@/components/admin/SettingsAdmin";
import { UsersAdmin } from "@/components/admin/UsersAdmin";
import { LogoMark } from "@/components/site/Logo";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { ApiError, apiGet } from "@/lib/api";
import { useSeo } from "@/lib/seo";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Layers },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "whatsapp", label: "WhatsApp Orders", icon: WhatsAppIcon },
  { id: "content", label: "Homepage & Banners", icon: Home },
  { id: "store", label: "Store Information", icon: Store },
  { id: "users", label: "Admin Users", icon: Users },
] as const;

function SignOutButton({ className }: { className?: string }) {
  const { signOut } = useClerk();
  const qc = useQueryClient();
  return (
    <button onClick={async () => { await signOut(); qc.removeQueries({ queryKey: ["admin"] }); }} className={className} data-testid="admin-sign-out-button">
      <LogOut className="size-4" /> Sign out
    </button>
  );
}

function AdminGate() {
  const me = useQuery({ queryKey: ["admin", "me"], queryFn: () => apiGet<Me>("/me"), retry: (n, e) => !(e instanceof ApiError && e.status === 403) && n < 2 });
  if (me.isLoading) return <div className="grid min-h-screen place-items-center"><Loader2 className="size-6 animate-spin text-brand" /></div>;
  if (me.isError || me.data?.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center" data-testid="admin-access-denied">
          <ShieldX className="mx-auto size-10 text-red-500" />
          <h1 className="mt-4 text-2xl font-extrabold text-navy">No admin access</h1>
          <p className="mt-2 text-sm text-slate-500">
            {me.data ? `You're signed in as ${me.data.email || "a member"}, but this account isn't an administrator.` : "We couldn't verify your account right now. Please try again."} Ask the store owner to grant you admin access.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/" className="rounded-xl border px-4 py-2 text-sm font-semibold text-navy">Back to website</Link>
            <SignOutButton className="flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white" />
          </div>
        </div>
      </div>
    );
  }
  return <Dashboard me={me.data} />;
}

function Dashboard({ me }: { me: Me }) {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab")! : "overview";
  const go = (id: string) => setParams({ tab: id }, { replace: true });
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-deep text-slate-300 lg:flex" data-testid="admin-sidebar">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-5">
          <LogoMark className="size-9" />
          <div><p className="font-heading text-sm font-extrabold text-white">Kumar Medical</p><p className="text-[11px] text-slate-400">Admin dashboard</p></div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => go(t.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", tab === t.id ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white")} data-testid={`admin-tab-${t.id}`}>
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5 hover:text-white" data-testid="admin-view-site-link"><ExternalLink className="size-4" /> View website</Link>
          <SignOutButton className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/5 hover:text-white" />
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <LogoMark className="size-8 lg:hidden" />
            <div>
              <h1 className="font-heading text-lg font-extrabold text-navy" data-testid="admin-page-title">{current.label}</h1>
              <p className="hidden text-xs text-slate-500 sm:block">Signed in as {me.email || me.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="hidden items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand sm:flex lg:hidden"><ExternalLink className="size-3.5" /> Site</Link>
            <UserButton />
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => go(t.id)} className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold", tab === t.id ? "bg-navy text-white" : "bg-slate-100 text-slate-600")} data-testid={`admin-mobile-tab-${t.id}`}>
              <t.icon className="size-3.5" /> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8" data-testid={`admin-panel-${tab}`}>
        {tab === "overview" && <Overview go={go} />}
        {tab === "products" && <ProductsAdmin />}
        {tab === "categories" && <CategoriesAdmin />}
        {tab === "enquiries" && <EnquiriesAdmin key="all" />}
        {tab === "whatsapp" && <EnquiriesAdmin key="wa" initialChannel="whatsapp" />}
        {tab === "content" && <SettingsAdmin section="content" />}
        {tab === "store" && <SettingsAdmin section="store" />}
        {tab === "users" && <UsersAdmin meId={me.user_id} />}
      </main>
    </div>
  );
}

export default function Admin() {
  useSeo({ title: "Admin Dashboard", description: "Kumar Medical Store administration." });
  return (
    <>
      <Show when="signed-in"><AdminGate /></Show>
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
    </>
  );
}
