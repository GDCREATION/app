import { Link } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { img } from "@/lib/constants";
import { useSeo } from "@/lib/seo";

export default function SignInPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  useSeo({ title: mode === "sign-in" ? "Admin Sign In" : "Admin Sign Up", description: "Secure administrator access for Kumar Medical Store." });
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy lg:flex">
        <img src={img("photo-1642055514517-7b52288890ec")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/90 to-brand/70" />
        <div className="relative flex flex-col justify-between p-12">
          <Logo light />
          <div>
            <ShieldCheck className="size-10 text-emerald-300" />
            <h1 className="mt-4 text-4xl font-extrabold text-white">Store admin portal</h1>
            <p className="mt-3 max-w-md text-slate-300">Manage products, availability, categories, customer enquiries, WhatsApp orders, homepage content and store information.</p>
          </div>
          <p className="text-xs text-slate-400">Access is limited to authorised store administrators.</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-6 bg-slate-50 px-4 py-10">
        <div className="lg:hidden"><Logo /></div>
        {mode === "sign-in" ? (
          <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
        ) : (
          <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
        )}
        <Link to="/" className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand" data-testid="auth-back-to-site"><ArrowLeft className="size-4" /> Back to website</Link>
      </div>
    </div>
  );
}
