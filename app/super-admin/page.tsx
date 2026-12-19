import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { auth } from "@/auth";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getDb } from "@/lib/db";
import { isSuperAdminEmail } from "@/lib/super-admin";
import { updateAdminRole } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!isSuperAdminEmail(session.user.email)) notFound();
}

async function changeAdminRole(formData: FormData) {
  "use server";
  await requireSuperAdmin();
  const db = await getDb();
  await updateAdminRole(db, formData.get("id"), formData.get("action"));
  revalidatePath("/super-admin");
}

export default async function SuperAdminPage() {
  await requireSuperAdmin();
  const db = await getDb();
  const [users, roles] = await Promise.all([
    db.collection("users").find({}, { projection: { handle: 1, email: 1 } }).sort({ _id: -1 }).toArray(),
    db.collection("adminRoles").find({}, { projection: { _id: 1 } }).toArray(),
  ]);
  const adminIds = new Set(roles.map((role) => role._id.toString()));

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="pb-3">
            <h1 className="text-lg font-semibold">Gestion des administrateurs</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Les super-admins sont définis par SUPER_ADMIN_EMAIL.
            </p>
            <Link href="/admin" className="text-sm underline">Dashboard admin</Link>
          </CardHeader>
          <CardContent>
            <ul>
              {users.map((user) => {
                const isSuperAdmin = isSuperAdminEmail(user.email);
                const isAdmin = adminIds.has(user._id.toString());
                return (
                  <li key={user._id.toString()} className="flex items-center justify-between gap-3 border-t py-2 first:border-t-0">
                    <div className="min-w-0 text-sm">
                      <p className="break-words">@{user.handle ?? "?"}</p>
                      <p className="break-all text-xs text-[hsl(var(--muted-foreground))]">{user.email ?? "Email absent"}</p>
                    </div>
                    {isSuperAdmin ? (
                      <span className="shrink-0 text-xs">Super-admin</span>
                    ) : (
                      <form action={changeAdminRole}>
                        <input type="hidden" name="id" value={user._id.toString()} />
                        <input type="hidden" name="action" value={isAdmin ? "revoke" : "grant"} />
                        <Button type="submit" size="sm" variant="outline">
                          {isAdmin ? "Retirer admin" : "Nommer admin"}
                        </Button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
