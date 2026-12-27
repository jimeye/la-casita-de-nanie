# La Casita de Nanie

Site vitrine et réservation en ligne pour la villa **La Casita de Nanie** à Ibiza — Next.js (App Router), responsive/PWA, i18n FR/EN/ES, paiement en ligne (Stripe, PayPal, Revolut) et backoffice admin.

Le site propose deux modes de réservation :
- **Chambres individuelles** (mode chambre d'hôtes, le propriétaire reste sur place, cuisine/salon/piscine partagés) ;
- **Maison entière** (privatisation complète, le propriétaire s'absente).

Réserver une chambre bloque automatiquement l'option "maison entière" pour ces dates, et réciproquement — cette logique est gérée dans `src/lib/availability.ts`.

## Prérequis

- Node.js 18+
- npm

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis renseigner au moins ADMIN_TOKEN
npm run dev
```

L'application tourne sur `http://localhost:3770`.

## Commandes

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run test
```

## Structure

- `src/app/[locale]` : pages publiques (accueil, séjours, galerie, réservation, contact, mentions légales, confidentialité) en FR/EN/ES
- `src/app/globals.css` : palette, typographie et animations ; `src/components/Effects.tsx` : défilement doux, arche, curseur
- `src/lib/todo.ts` : emplacements « [À fournir : …] » affichés tant que le téléphone, les réseaux ou les photos manquent
- `src/app/admin` : backoffice (protégé par mot de passe `ADMIN_TOKEN`)
- `src/app/api` : routes API (publiques, paiements, webhooks, admin)
- `src/lib` : logique métier (données, auth, emails, paiements, i18n)
- `data/*.json` : contenu initial du site, utilisé tant que rien n'a été enregistré depuis l'admin

## Variables d'environnement

Voir `.env.example`. Les principales :

| Variable | Description |
| --- | --- |
| `ADMIN_TOKEN` | Mot de passe du backoffice admin (12 caractères minimum ; sans lui, l'admin reste fermé) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (pour les redirections de paiement) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_EMAIL` | Envoi des emails de confirmation. `ADMIN_EMAIL` accepte plusieurs adresses séparées par des virgules ; les réponses des clients vont à la première |
| `DATABASE_URL` | Base Postgres (Neon) : réservations, contenu modifié dans l'admin, photos envoyées. Les tables sont créées automatiquement |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Paiement par carte via Stripe Checkout |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` | Paiement PayPal (`sandbox` ou `live`) |
| `REVOLUT_API_KEY`, `REVOLUT_MODE` | Paiement Revolut Checkout (`sandbox` ou `live`) |

Un moyen de paiement n'apparaît sur la page de réservation que si ses clés sont configurées **et** activé depuis `/admin/settings`.

### Webhooks à configurer côté prestataire

- Stripe : `POST /api/webhooks/stripe` (événement `checkout.session.completed`)
- Revolut : `POST /api/webhooks/revolut` (événement `ORDER_COMPLETED`)
- PayPal : pas de webhook requis, la capture se fait au retour du client sur `/api/payments/paypal/return`

Ces webhooks confirment aussi les clients qui ferment la page juste après avoir payé. La page de succès vérifie de son côté le paiement auprès du prestataire.

## Réservation avec acompte de 30 %

1. Le client choisit ses dates ; le serveur recalcule le prix (`src/lib/pricing.ts`) et retient les dates 40 minutes, sous verrou : deux clients ne peuvent pas prendre les mêmes (`src/lib/bookings.ts`).
2. Il règle 30 % du total, ménage compris. Le solde se paie sur place.
3. Le paiement est vérifié chez le prestataire (montant et devise compris), puis la réservation est confirmée et les emails partent.
4. Si le paiement arrive trop tard et que les dates ont été reprises, la réservation est signalée « À vérifier » dans l'admin.

**Virement** : proposé dès que l'IBAN est enregistré dans `/admin/settings` (il reste en base, jamais dans le dépôt). Les dates sont retenues 5 jours, au plus tard jusqu'à l'arrivée ; le client reçoit l'IBAN et une référence, et « Acompte reçu » dans l'admin confirme la réservation.

Sans `DATABASE_URL` ou sans moyen de paiement, la page de réservation invite à écrire.

Tests avec base (nom finissant par `_test`, elle est vidée) :

```bash
DATABASE_URL=postgres://postgres@127.0.0.1:5432/casita_test npm run test:run
```

## Backoffice admin

Accessible sur `/admin`. Planning mensuel, réservations (détail, acompte, solde, note, annulation), saisie manuelle, dates bloquées, chambres et prix, photos (envoi direct), fiche de la maison, moyens de paiement et état de la configuration.

Annuler une réservation ne rembourse pas : le remboursement se fait chez le prestataire, puis se note dans l'admin.

## PWA

Le site est installable sur mobile (`manifest.webmanifest` + service worker). Pour un rendu optimal sur iOS, ajouter des icônes PNG dédiées (`apple-icon.png`) en complément du SVG fourni.

## Déploiement

Vercel utilise `vercel.json` avec `buildCommand: bash build.sh`.
