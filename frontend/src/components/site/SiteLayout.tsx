import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Phone } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CartSheet } from "@/components/site/CartSheet";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { telHref } from "@/lib/constants";
import { useSettings } from "@/lib/queries";
import { GENERAL_MESSAGE, waLink } from "@/lib/whatsapp";

function FloatingActions() {
  const s = useSettings();
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <a href={telHref(s.phones[0] ?? "")} aria-label="Call Kumar Medical Store" className="grid size-12 place-items-center rounded-full bg-white text-brand shadow-lg shadow-slate-900/15 ring-1 ring-slate-200 transition-transform hover:scale-105 sm:hidden" data-testid="floating-call-button">
        <Phone className="size-5" />
      </a>
      <a href={waLink(s.whatsapp, GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" aria-label="Chat with pharmacist on WhatsApp" className="group relative flex items-center" data-testid="floating-whatsapp-button">
        <span className="pointer-events-none mr-3 hidden translate-x-2 rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-[opacity,transform] group-hover:translate-x-0 group-hover:opacity-100 sm:block">
          Chat with Pharmacist
        </span>
        <span className="relative grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-xl shadow-emerald-600/30 transition-transform group-hover:scale-105">
          <span className="absolute inset-0 animate-wa-pulse rounded-full bg-whatsapp" />
          <WhatsAppIcon className="relative size-7" />
        </span>
      </a>
    </div>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartSheet />
      <FloatingActions />
    </div>
  );
}
