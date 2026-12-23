import Link from "next/link";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = {
  title: "Politique de confidentialité · Social140",
  description:
    "Quelles données Social140 collecte, pourquoi, combien de temps, et vos droits.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader className="space-y-1">
            <h1 className="text-lg font-semibold">
              Politique de confidentialité
            </h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Dernière mise à jour : 23 décembre 2026.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6">
            <section className="space-y-2">
              <h2 className="font-semibold">Qui est responsable</h2>
              <p>
                Social140 est une expérience personnelle de{" "}
                <a href="https://codewithadu.de/#soutien" className="underline">
                  codewithadu.de
                </a>
                . Pour toute question sur vos données, vous pouvez nous
                contacter via{" "}
                <a href="https://codewithadu.de/#soutien" className="underline">
                  codewithadu.de
                </a>
                .
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Données collectées</h2>
              <p>
                Pour faire fonctionner le réseau, Social140 conserve uniquement
                :
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  votre adresse email, qui sert à vous envoyer le lien magique
                  de connexion — il n’y a pas de mot de passe ;
                </li>
                <li>
                  votre profil : pseudo, nom affiché, bio, avatar et bannière
                  choisis parmi les visuels proposés ;
                </li>
                <li>
                  vos messages et commentaires, leurs dates, et vos likes ;
                </li>
                <li>
                  vos abonnements : les profils que vous suivez, dans la limite
                  de 7 ;
                </li>
                <li>
                  un compteur par jour de publication, pour appliquer le quota
                  quotidien de messages ;
                </li>
                <li>
                  les jetons techniques de connexion : lien magique valable 10
                  minutes et session de connexion.
                </li>
              </ul>
              <p>
                Social140 ne collecte ni numéro de téléphone, ni localisation,
                ni contacts, et ne dépose aucun cookie publicitaire. Le seul
                cookie utilisé est celui de votre session de connexion. La
                mesure d’audience est assurée par Plausible, sans cookie ni
                données personnelles.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Ce qui est public</h2>
              <p>
                Votre profil, vos messages, vos commentaires et vos likes sont
                publics. Vos abonnements sont visibles par les membres
                connectés dans le graphe « Mon réseau ». Votre adresse email
                n’est jamais affichée publiquement.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Durée de conservation</h2>
              <p>
                Le fil oublie : le réseau conserve au maximum 140 messages par
                utilisateur actif, et les messages les plus anciens sont
                supprimés définitivement avec leurs commentaires et leurs
                likes, comme l’expliquent les{" "}
                <Link href="/conditions" className="underline">
                  conditions d’utilisation
                </Link>
                . Vous pouvez aussi supprimer vos propres messages à tout
                moment.
              </p>
              <p>
                Votre compte et votre profil sont conservés tant que vous
                utilisez Social140. Vous pouvez demander la suppression de
                votre compte et de vos données à tout moment via le contact
                ci-dessus ; la suppression est faite manuellement.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Partage des données</h2>
              <p>
                Vos données ne sont ni vendues, ni cédées, ni utilisées à des
                fins publicitaires. Elles transitent uniquement par les
                prestataires techniques nécessaires au fonctionnement du
                service : l’hébergement du site, la base de données, l’envoi
                des emails de connexion et la mesure d’audience anonyme
                (Plausible).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Vos droits</h2>
              <p>
                Conformément au Règlement général sur la protection des données
                (RGPD), vous pouvez demander l’accès à vos données, leur
                rectification, leur suppression ou leur portabilité, ainsi que
                vous opposer à leur traitement, en nous contactant via{" "}
                <a href="https://codewithadu.de/#soutien" className="underline">
                  codewithadu.de
                </a>
                . Vous pouvez également saisir la CNIL si vous estimez que vos
                droits ne sont pas respectés.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-semibold">Modifications</h2>
              <p>
                Cette politique peut évoluer avec le service. La date de
                dernière mise à jour figure en haut de cette page, et les
                changements importants seront signalés sur le site.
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
