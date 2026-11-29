import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiGet, apiPatch, errorMessage } from "@/lib/api";
import type { RoleIn, UsersOut } from "@/lib/types";

export function UsersAdmin({ meId }: { meId: string }) {
  const { data, isLoading } = useQuery({ queryKey: ["admin", "users"], queryFn: () => apiGet<UsersOut>("/users") });
  const qc = useQueryClient();
  const setRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => apiPatch<RoleIn>(`/users/${id}/role`, { role }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "users"] }); toast.success("Role updated"); },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="size-5 animate-spin text-slate-400" /></div>;
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Anyone who signs up starts as a <b>member</b> with no admin access. Promote trusted staff to <b>admin</b> here.</p>
      <ul className="divide-y overflow-hidden rounded-2xl border border-slate-200 bg-white" data-testid="admin-users-list">
        {(data?.users ?? []).map((u) => (
          <li key={u.user_id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4" data-testid={`admin-user-row-${u.user_id}`}>
            <div>
              <p className="font-semibold text-navy">{u.name || u.email || u.user_id} {u.user_id === meId && <span className="ml-1 text-xs font-normal text-slate-400">(you)</span>}</p>
              <p className="text-xs text-slate-500">{u.email}</p>
            </div>
            <Select value={u.role} onValueChange={(v: string) => setRole.mutate({ id: u.user_id, role: v })}>
              <SelectTrigger className="h-9 min-w-32" data-testid={`admin-user-role-${u.user_id}`}><SelectValue /></SelectTrigger>
              <SelectContent>{(data?.roles ?? []).map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </li>
        ))}
      </ul>
    </div>
  );
}
