import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = {
  title: "Conditions d'utilisation · Social140",
  description: "Les règles d'utilisation de Social140.",
};

export default function ConditionsPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="space-y-1">
            <h1 className="text-lg font-semibold">Conditions d&apos;utilisation</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              En utilisant Social140, vous acceptez les règles ci-dessous.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6">
            <section className="space-y-1">
              <h2 className="font-semibold">Minimum d'âge requis</h2>
              <p>
                Vous devez avoir au moins 16 ans pour utiliser Social140. Si vous avez moins de l'âge requis dans votre pays, vous n&apos;êtes pas autorisé à créer un compte.
                Si vous avez moins de l'âge requis dans votre pays, vous ne devez pas utiliser Social140.
                Un contrôle d'âge à la création de compte ne sert à rien car il est facile de le contourner.
              </p>
            </section>
            <section className="space-y-1">
              <h2 className="font-semibold">Comptes utilisateurs</h2>
              <p>
                Pour des raisons architecturales et sécuritaires, vous ne pouvez pas supprimer votre compte.
                Vos messages, commentaires et likes resteront associés à votre compte même si vous ne pouvez pas le supprimer.
                Vous pouvez modifier votre profil et vos informations personnelles à tout moment.
              </p>
            </section>
            <section className="space-y-1">
              <h2 className="font-semibold">Un seul message par jour</h2>
              <p>
                Chaque utilisateur peut publier <strong>un seul message par jour</strong>, qu&apos;il s&apos;agisse
                d&apos;un post ou d&apos;un commentaire. Les deux types de messages partagent le même quota :
                après avoir publié un post, vous ne pouvez pas commenter le même jour, et inversement.
              </p>
              <p className="text-[hsl(var(--muted-foreground))]">
                Le quota est calculé par journée calendaire UTC et est réinitialisé à minuit UTC. Cette limite
                est appliquée techniquement : tout message supplémentaire envoyé avant la réinitialisation est
                refusé.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Texte uniquement, 140 caractères</h2>
              <p>
                Les posts et les commentaires sont limités à 140 caractères (comptés en graphèmes, pour bien
                gérer les emojis et les accents). Seul le texte est autorisé : pas d&apos;images, de vidéos,
                d&apos;audios ni de fichiers.
              </p>
              <p className="text-[hsl(var(--muted-foreground))]">
                Certains pseudos sont réservés (admin, login, profile, conditions, etc.) et ne peuvent pas être
                utilisés.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Likes</h2>
              <p>
                Chaque utilisateur peut mettre un seul like par post et peut le retirer à tout moment.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Abonnements</h2>
              <p>
                Chaque utilisateur ne peut s'abonner qu'à un nombre limité d'autres utilisateurs et peut se désabonner à tout moment.
                Cette limite est de 7 abonnements par utilisateur.
                Le calcul est simple : les noms d'utilisateurs sont limités à 20 caractères et sont pris en compte pour déterminer le nombre d'abonnements possibles.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Nombre de messages</h2>
              <p>
                Chaque utilisateur ne peut publier qu'un nombre limité de messages (posts et commentaires) en tout.
                Cette limite est de 140 messages par utilisateur.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Contenus autorisés</h2>
              <p>
                Vous vous engagez à publier des contenus licites et respectueux : pas de harcèlement,
                d&apos;insultes, de propos haineux, de spam ou de diffusion d&apos;informations personnelles
                appartenant à autrui.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Conservation des messages</h2>
              <p>
                Vous pouvez supprimer vos propres messages et commentaires à tout moment, mais vous ne pouvez
                pas les modifier. Supprimer un post supprime aussi ses commentaires et ses likes.

                Pour garder le fil lisible, les posts les plus anciens peuvent être supprimés automatiquement
                lorsque le nombre maximal de messages est dépassé. Leurs commentaires et likes sont alors
                supprimés également.
              </p>
            </section>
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
