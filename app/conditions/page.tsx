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
            <h1 className="text-lg font-semibold">Conditions d’utilisation</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Social140 est un petit réseau de messages courts : 140 caractères,
              un seul message par jour, et un fil qui oublie. En utilisant
              Social140, vous acceptez les règles ci-dessous.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6">
            <section className="space-y-1">
              <h2 className="font-semibold">Âge minimum</h2>
              <p>
                Vous devez avoir au moins 16 ans pour utiliser Social140, ou
                l’âge requis dans votre pays s’il est plus élevé.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Votre compte</h2>
              <p>
                La connexion se fait par lien magique envoyé par e-mail, sans
                mot de passe. Vous pouvez modifier votre pseudo, votre bio,
                votre avatar et votre bannière à tout moment. Certains pseudos
                sont réservés (admin, login, profile, conditions, etc.) et ne
                peuvent pas être utilisés.
              </p>
              <p className="text-[hsl(var(--muted-foreground))]">
                La suppression du compte n’est pas proposée pour le moment.
                Vous pouvez en revanche supprimer vos messages et vos
                commentaires à tout moment, et retirer vos likes.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Un seul message par jour</h2>
              <p>
                Chaque utilisateur peut publier{" "}
                <strong>un seul message par jour</strong>, qu’il s’agisse d’un
                post ou d’un commentaire. Les deux partagent le même quota :
                après avoir publié un post, vous ne pouvez pas commenter le
                même jour, et inversement.
              </p>
              <p className="text-[hsl(var(--muted-foreground))]">
                Le quota se remet à zéro à minuit UTC, un seul horaire pour
                tout le monde — soit 1 h du matin en France l’hiver et 2 h
                l’été. Supprimer votre message du jour ne vous rend pas un
                nouveau message : il faudra attendre la remise à zéro.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">140 caractères, texte uniquement</h2>
              <p>
                Les posts et les commentaires sont limités à 140 caractères,
                comptés en graphèmes pour bien gérer les emojis et les
                accents. Seul le texte est autorisé : pas d’images, de
                vidéos, d’audios ni de fichiers.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">140 messages présents</h2>
              <p>
                Votre profil peut contenir{" "}
                <strong>140 messages au maximum</strong>, posts et
                commentaires confondus. Ce sont les messages présents qui
                comptent : supprimer un ancien message libère une place pour
                un nouveau.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Le fil oublie</h2>
              <p>
                Social140 n’est pas une archive. Le fil garde au maximum
                140 messages par utilisateur actif — un utilisateur actif est
                quelqu’un qui a publié dans les 30 derniers jours. Au-delà,
                les messages les plus anciens sont supprimés définitivement,
                avec leurs commentaires et leurs likes. Tant que vous
                publiez, vos messages restent ; si vous partez longtemps, le
                fil finit par vous oublier. Écrivez pour aujourd’hui, dites
                l’essentiel.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Likes et abonnements</h2>
              <p>
                Vous pouvez mettre un seul like par post et le retirer à tout
                moment. Vous pouvez suivre jusqu’à 7 profils ; les messages
                des profils que vous suivez ne sont visibles que sur votre
                propre profil. Les abonnements eux-mêmes sont visibles par
                les membres connectés dans le graphe « Mon réseau », qui
                montre les profils atteignables de proche en proche, dans la
                limite de 140 profils. Vous pouvez vous désabonner à tout
                moment.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Vos messages</h2>
              <p>
                Vous pouvez supprimer vos propres messages et commentaires à
                tout moment, mais vous ne pouvez pas les modifier. Supprimer
                un post supprime aussi ses commentaires et ses likes.
              </p>
            </section>

            <section className="space-y-1">
              <h2 className="font-semibold">Contenus autorisés</h2>
              <p>
                Vous vous engagez à publier des contenus licites et
                respectueux : pas de harcèlement, d’insultes, de propos
                haineux, de spam ou de diffusion d’informations personnelles
                appartenant à autrui.
              </p>
            </section>

            <p className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-[hsl(var(--muted-foreground))]">
              <Link href="/" className="underline">
                Retour au fil
              </Link>
              <Link href="/about" className="underline">
                À propos
              </Link>
              <Link href="/conditions" className="underline">
                Conditions d’utilisation
              </Link>
              <Link href="/confidentialite" className="underline">
                Politique de confidentialité
              </Link>
              <a href="https://codewithadu.de/#soutien" className="underline">
                codewithadu.de
              </a>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}