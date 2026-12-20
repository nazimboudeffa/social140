import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DbSizeCalculator } from "@/components/db-size-calculator";
import { DAILY_MESSAGE_LIMIT } from "@/lib/constants";

export const metadata = {
  title: "À propos · Social140",
  description:
    `Social140, écrire court, écrire rarement : 140 caractères, ${DAILY_MESSAGE_LIMIT} message(s) par jour, 7 profils suivis, un fil qui oublie.`,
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
              Social140, écrire court, écrire rarement.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6">
            <section className="space-y-2">
              <p>
                Social140 est un petit réseau social en texte seul. Pas
                d’images, pas de vidéos, pas de flux infini : des messages de
                140 caractères maximum, {DAILY_MESSAGE_LIMIT} message(s) par jour et par personne, post ou
                commentaire confondus.
              </p>
              <p>
                L’idée est simple : quand on ne peut publier que rarement chaque
                jour, on choisit ses mots. Quand on ne peut garder que 140
                messages présents, on choisit ce qui compte. Et quand on ne
                suit que 7 profils, on choisit ses gens.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Le fil oublie</h2>
              <p>
                Social140 n’est pas une archive. Le réseau conserve au maximum
                140 messages par utilisateur actif — quelqu’un qui a publié
                dans les 30 derniers jours. Au-delà, les messages les plus
                anciens sont supprimés définitivement, avec leurs
                commentaires et leurs likes.
              </p>
              <p>
                Tant que vous publiez, vos messages restent. Si vous partez
                longtemps, le fil finit par vous oublier. La mémoire du
                réseau, ce sont les gens qui sont là.
              </p>
              <p>
                Le fil affiche 7 messages à la fois, avec un bouton « Afficher
                plus » pour dérouler la suite. On arrive, on lit sept
                messages, on a fait le tour.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">
                Combien de place prend le réseau ?
              </h2>
              <p>
                Les paramètres bornent la base de données : 140 caractères par
                message, 140 messages présents par personne, un fil limité à
                140 messages par utilisateur actif. Déplacez les curseurs pour
                voir la taille maximale selon le nombre d’utilisateurs actifs.
              </p>
              <DbSizeCalculator />
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Une expérience personnelle</h2>
              <p>
                Social140 est une expérience personnelle de{" "}
                <a href="https://codewithadu.de/#soutien" className="underline">
                  codewithadu.de
                </a>
                , sans publicité et sans algorithme de recommandation.
              </p>
              <p>
                Les règles complètes sont dans les{" "}
                <Link href="/conditions" className="underline">
                  conditions d’utilisation
                </Link>
                .
              </p>
              <p>Écrivez pour aujourd’hui, dites l’essentiel.</p>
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
