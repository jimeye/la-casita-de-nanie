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
- `data/*.json` : contenu du site (villa, chambres/offres, galerie, réservations, dates bloquées, réglages)

## Variables d'environnement

Voir `.env.example`. Les principales :

| Variable | Description |
| --- | --- |
| `ADMIN_TOKEN` | Mot de passe du backoffice admin (12 caractères minimum ; sans lui, l'admin reste fermé) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (pour les redirections de paiement) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_EMAIL` | Envoi des emails de confirmation |
| `GITHUB_TOKEN`, `GITHUB_REPO_OWNER`, `GITHUB_REPO_NAME`, `GITHUB_BRANCH` | Persistance des modifications admin (utile sur Vercel où le système de fichiers est en lecture seule) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Paiement par carte via Stripe Checkout |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` | Paiement PayPal (`sandbox` ou `live`) |
| `REVOLUT_API_KEY`, `REVOLUT_MODE` | Paiement Revolut Checkout (`sandbox` ou `live`) |

Un moyen de paiement n'apparaît sur la page de réservation que si ses clés sont configurées **et** activé depuis `/admin/settings`.

### Webhooks à configurer côté prestataire

- Stripe : `POST /api/webhooks/stripe` (événement `checkout.session.completed`)
- Revolut : `POST /api/webhooks/revolut` (événement `ORDER_COMPLETED`)
- PayPal : pas de webhook requis, la capture se fait au retour du client sur `/api/payments/paypal/return`

Ces webhooks sont un filet de sécurité : la page de succès vérifie aussi directement le paiement au retour du client (Stripe via `session_id`, Revolut via l'order id), donc la réservation est confirmée même si le webhook n'est pas encore configuré.

## Backoffice admin

Accessible sur `/admin` (redirige vers `/admin/login` si non connecté). Permet de gérer :

- la fiche villa (description multilingue, équipements, contact)
- les chambres et l'offre "maison entière" (nom, description, capacité, prix/nuit, frais de ménage, acompte, séjour minimum)
- la galerie photos (URL d'image déjà hébergée, ex. Cloudinary/Imgur/S3), chaque photo pouvant être associée à une chambre précise ou rester générale
- les réservations (statut)
- les dates bloquées manuellement, globalement ou pour une chambre précise (en plus des réservations confirmées)
- l'activation de chaque moyen de paiement

## PWA

Le site est installable sur mobile (`manifest.webmanifest` + service worker). Pour un rendu optimal sur iOS, ajouter des icônes PNG dédiées (`apple-icon.png`) en complément du SVG fourni.

## Déploiement

Vercel utilise `vercel.json` avec `buildCommand: bash build.sh`.
