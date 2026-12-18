import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = {
  title: "À propos · Social140",
  description: "À propos de Social140.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="space-y-1">
            <h1 className="text-lg font-semibold">À propos</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6">
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
              do eiusmod tempor incididunt ut labore et dolore magna aliqua.
              Ut enim ad minim veniam, quis nostrud exercitation ullamco
              laboris nisi ut aliquip ex ea commodo consequat.
            </p>
            <p>
              Duis aute irure dolor in reprehenderit in voluptate velit esse
              cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
              cupidatat non proident, sunt in culpa qui officia deserunt
              mollit anim id est laborum.
            </p>
            <p className="pt-2 text-xs text-[hsl(var(--muted-foreground))]">
              <Link href="/" className="underline">
                Retour au fil
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
