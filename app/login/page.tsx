"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error")) {
      setStatus("error");
      setMessage("Connexion impossible. Les inscriptions sont peut-être complètes ou le lien a expiré.");
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage(null);

    const res = await signIn("nodemailer", {
      email,
      redirect: false,
      callbackUrl: "/",
    });

    if (res?.error) {
      setStatus("error");
      setMessage("Impossible d'envoyer le lien. Les inscriptions sont peut-être complètes ou le service indisponible.");
      return;
    }

    setStatus("sent");
    setMessage("Lien magique envoyé. Vérifiez votre boîte mail (votre dossier spams).");
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--muted))]">
      <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16">
        <div className="space-y-1 text-center">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            Social140
          </Link>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Connexion par lien magique (email)</p>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-lg font-semibold">Se connecter</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Recevez un lien de connexion par email. Pas de mot de passe.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={status === "loading"}>
                {status === "loading" ? "Envoi..." : "Recevoir le lien magique"}
              </Button>
              {message && (
                <p className={`text-sm ${status === "error" ? "text-red-600" : "text-emerald-700"}`}>{message}</p>
              )}
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[hsl(var(--muted-foreground))]">
          En continuant, vous acceptez les{" "}
          <Link
            href="/conditions"
            className="underline decoration-solid underline-offset-2"
            style={{ textDecoration: "underline" }}
          >
            conditions d&apos;utilisation
          </Link>{" "}
          et la{" "}
          <Link
            href="/confidentialite"
            className="underline decoration-solid underline-offset-2"
            style={{ textDecoration: "underline" }}
          >
            politique de confidentialité
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
