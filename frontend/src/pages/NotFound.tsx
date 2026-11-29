import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { useSeo } from "@/lib/seo";

export default function NotFound() {
  useSeo({ title: "Page not found", description: "The page you are looking for could not be found." });
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center" data-testid="not-found-page">
      <Compass className="size-12 text-sky-300" />
      <h1 className="mt-5 text-3xl font-extrabold text-navy">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you're looking for doesn't exist or has moved.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white" data-testid="not-found-home-link">Go home</Link>
        <Link to="/products" className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-navy" data-testid="not-found-products-link">Browse products</Link>
      </div>
    </div>
  );
}
