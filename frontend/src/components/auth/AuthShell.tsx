import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { setAuthTokenGetter } from "@/lib/api";

function TokenBridge() {
  const { getToken, userId } = useAuth();
  const qc = useQueryClient();
  // Registered during render so the very first admin query already carries the token.
  setAuthTokenGetter(() => getToken());
  useEffect(() => {
    // A different (or no) account must never see the previous account's admin cache.
    qc.removeQueries({ queryKey: ["admin"] });
  }, [userId, qc]);
  useEffect(() => () => setAuthTokenGetter(null), []);
  return null;
}

/** Layout for /admin, /sign-in, /sign-up — the public site never waits on Clerk. */
export default function AuthShell() {
  return (
    <ClerkAuthProvider>
      <TokenBridge />
      <Outlet />
    </ClerkAuthProvider>
  );
}
