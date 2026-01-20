# JibLi-Service 🚗🧹🔧

> ✅ **Milestone 1 Complete** - Production-ready core: DB schema + RLS + Typed SDK + UI

Plateforme de services à la demande au Maroc - "Uber for services"

## 🚀 Quick Start (5 Commands)

```bash
npm install                           # 1. Install dependencies
supabase start                        # 2. Start Supabase
supabase db push                      # 3. Apply migrations
supabase functions deploy jobs-create # 4. Deploy Edge Functions
supabase functions deploy offers-accept
supabase functions deploy jobs-transition
npm run dev                           # 5. Start dev server
```

**Then visit:**
- Customer app: http://localhost:3000/app/jobs
- Provider app: http://localhost:3000/pro/offers
- Supabase Studio: http://localhost:54323

📖 **Detailed guides**: See [QUICKSTART.md](./QUICKSTART.md) | [MILESTONE1_SETUP.md](./MILESTONE1_SETUP.md)

## 📋 Table des matières

- [Présentation](#présentation)
- [Architecture](#architecture)
- [Stack Technique](#stack-technique)
- [Installation](#installation)
- [Développement](#développement)
- [Structure du Projet](#structure-du-projet)
- [Contribution](#contribution)

## Présentation

JibLi-Service est une marketplace de services à la demande inspirée d'Uber, permettant aux clients de trouver des prestataires de confiance pour divers services (lavage de voiture, plomberie, nettoyage, etc.) au Maroc.

### ✅ Milestone 1: COMPLETE

**Delivered**:
- ✅ Complete database schema (13 tables, 5 enums)
- ✅ Row-Level Security (40+ policies)
- ✅ SQL functions for privileged operations (atomic, state machine)
- ✅ Edge Functions (jobs-create, offers-accept, jobs-transition)
- ✅ Typed SDK with real implementations (no stubs)
- ✅ Customer jobs page (loading/error/empty states)
- ✅ Provider offers page (countdown timers, accept/decline)
- ✅ Production-ready architecture (RLS + outbox pattern + audit trail)

**Documentation**:
- 📖 [QUICKSTART.md](./QUICKSTART.md) - 5-minute setup
- 📖 [MILESTONE1_SETUP.md](./MILESTONE1_SETUP.md) - Detailed setup
- 📖 [MILESTONE1_SUMMARY.md](./MILESTONE1_SUMMARY.md) - Implementation details
- 📖 [TESTING.md](./TESTING.md) - Test suites
- 📖 [CHECKLIST.md](./CHECKLIST.md) - Acceptance criteria
- 📖 [DELIVERY.md](./DELIVERY.md) - Delivery report

### Fonctionnalités principales

- **Pour les clients :** Créer des demandes de service, suivre l'état en temps réel, payer de façon sécurisée
- **Pour les prestataires :** Recevoir des offres, gérer les missions, suivre les revenus
- **Pour les admins :** Superviser la plateforme, approuver les prestataires, gérer les litiges

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
├─────────────────────┬───────────────────────┬───────────────┤
│   Next.js Web App   │   Next.js Admin App   │  Mobile App   │
│   (Customer + Pro)  │   (Dashboard)        │   (Future)    │
└─────────────────────┴───────────────────────┴───────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Shared Packages                         │
├─────────────────────┬───────────────────────┬───────────────┤
│   @jibli/ui         │   @jibli/sdk          │ @jibli/config │
│   (UI Components)   │   (API Client)        │  (Config)     │
└─────────────────────┴───────────────────────┴───────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend Services                         │
├─────────────────────┬───────────────────────┬───────────────┤
│   Supabase          │   Edge Functions      │   Webhooks    │
│   (Postgres + RLS)  │   (Business Logic)    │   (Stripe)    │
└─────────────────────┴───────────────────────┴───────────────┘
```

## Stack Technique

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **UI Components:** shadcn/ui + custom components
- **Forms:** react-hook-form + zod
- **State:** React hooks + TanStack Query (future)
- **Auth:** Supabase Auth

### Backend
- **Database:** PostgreSQL (via Supabase)
- **Auth:** Supabase Authentication
- **Realtime:** Supabase Realtime (Subscriptions)
- **Storage:** Supabase Storage
- **Server Logic:** Supabase Edge Functions (Deno)
- **Payments:** Stripe (future)

### DevOps
- **Hosting:** Vercel (Frontend) + Supabase (Backend)
- **Monorepo:** npm workspaces
- **Build Tool:** Turborepo
- **Package Manager:** npm

## Installation

### Prérequis

- Node.js >= 18.0.0
- npm >= 9.0.0
- Supabase CLI (optionnel, pour le dev local)

### 1. Cloner le repository

```bash
git clone https://github.com/your-org/jibli-service.git
cd jibli-service
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Copier les fichiers `.env.example` dans les deux apps:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local
```

Configurer les variables avec vos credentials Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Lancer Supabase (optionnel)

Pour le développement local avec Supabase:

```bash
supabase start
```

### 5. Lancer les applications

```bash
# Toutes les apps en parallèle
npm run dev:all

# Ou individuellement
npm run dev --filter=@jibli/web    # Port 3000
npm run dev --filter=@jibli/admin  # Port 3001
```

### 6. Ouvrir les applications

- **Web App:** http://localhost:3000
- **Admin Dashboard:** http://localhost:3001

## Développement

### Commandes disponibles

```bash
# Installation
npm install

# Développement
npm run dev:all              # Lancer toutes les apps
npm run dev                  # Lancer avec Turborepo
npm run dev --filter=@jibli/web
npm run dev --filter=@jibli/admin

# Build
npm run build                # Construire toutes les apps
npm run build --filter=@jibli/web
npm run build --filter=@jibli/admin

# Linting
npm run lint

# Type checking
npm run typecheck

# Formatage
npm run format
```

### Workflow recommandé

1. Créer une branche feature: `git checkout -b feature/ma-fonctionnalite`
2. Faire les modifications
3. Lancer les tests et checks: `npm run lint && npm run typecheck`
4. Commit: `git commit -m "feat: ajouter ma fonctionnalité"`
5. Push et créer une Pull Request

### Structure des workspaces

Le projet utilise npm workspaces avec Turborepo pour gérer les dépendances partagées:

```
jibli-service/
├── apps/
│   ├── web/          # Next.js app (Customer + Provider)
│   └── admin/        # Next.js app (Admin Dashboard)
├── packages/
│   ├── ui/           # Shared UI components
│   ├── sdk/          # Typed API client + schemas
│   └── config/       # Shared configs (tsconfig, tailwind, etc.)
└── supabase/         # Database migrations + edge functions
```

## Structure du Projet

### Apps

#### `apps/web/`
Application Next.js pour les clients et prestataires.

```
apps/web/
├── app/
│   ├── (public)/     # Pages publiques
│   ├── app/          # Routes clients (/app/*)
│   ├── pro/          # Routes prestataires (/pro/*)
│   └── auth/         # Authentification
├── components/
│   ├── auth/         # Auth components
│   ├── features/     # Feature-specific components
│   └── ui/           # App-specific UI overrides
├── lib/
│   └── supabase/     # Supabase client setup
└── middleware.ts     # Auth & role-based routing
```

#### `apps/admin/`
Application Next.js pour l'administration.

```
apps/admin/
├── app/
│   ├── admin/        # Routes admin (/admin/*)
│   └── login/        # Admin login
├── components/
│   └── admin/        # Admin-specific components
└── lib/
    └── supabase/     # Supabase client setup
```

### Packages

#### `packages/ui/`
Composants UI partagés et primitives de layout.

**Exports:**
- `AppShell` - Layout principal avec navigation
- `PageHeader` - Header de page avec actions
- `Section` - Section conteneur
- `Card` - Composant carte
- `EmptyState` - État vide stylisé
- `SkeletonList` - Skeleton loaders
- `StatCard` - Carte statistique
- Primitives shadcn/ui (Button, Input, Dialog, etc.)

#### `packages/sdk/`
Client API typé avec validation Zod.

**Modules:**
- `jobs` - Création, listing, transitions de jobs
- `offers` - Gestion des offres
- `users` - Profils utilisateurs
- `providers` - Profils prestataires
- `payments` - Paiements (Milestone 2+)
- `reviews` - Avis (Milestone 2+)
- `services` - Catalogue services
- `cities` - Catalogue villes
- `realtime` - Abonnements temps réel (Milestone 2+)

#### `packages/config/`
Configurations partagées.

- `tsconfig.json` - Config TypeScript
- `tailwind.config.js` - Config Tailwind
- `eslint.config.js` - Config ESLint
- `routes.ts` - Routes et navigation (single source of truth)

### Supabase

#### `supabase/migrations/`
Migrations de base de données.

#### `supabase/functions/`
Edge Functions pour la logique serveur.

- `jobs-create` - Création de job avec dispatch
- `offers-accept` - Acceptation d'offre (atomic)
- `jobs-transition` - Transitions de statut
- `webhooks-stripe` - Webhooks Stripe
- `admin-override` - Actions admin privilégiées

## Convention de Routage Basée sur les Rôles

Le projet utilise un système de routage basé sur les rôles défini dans `packages/config/routes.ts`:

- **Client** → `/app/*`
- **Prestataire** → `/pro/*`
- **Admin** → `/admin/*`

Les middlewares et composants `ProtectedRoute` / `RoleGuard` assurent que:
1. Les utilisateurs non authentifiés sont redirigés vers `/auth/sign-in`
2. Les utilisateurs ne peuvent pas accéder aux routes d'autres rôles
3. Les redirections sont cohérentes après login

## Documentation Supplémentaire

- [Architecture](docs/ARCHITECTURE.md) - Architecture détaillée
- [Runbook](docs/RUNBOOK.md) - Guide opérationnel
- [RLS Policy Guide](supabase/RLS_POLICY_NAMING_CONVENTION.md) - Conventions de sécurité

## Roadmap

### Milestone 0 ✅
- [x] Initialisation monorepo
- [x] Setup Next.js apps
- [x] Configuration Tailwind + shadcn/ui
- [x] Création packages/ui avec composants partagés
- [x] Création packages/sdk avec types et schemas
- [x] Setup Supabase auth
- [x] Routing basé sur les rôles
- [x] Pages d'exemple (Client jobs, Admin overview)

### Milestone 1 (En cours)
- [ ] Database schema complet
- [ ] RLS policies
- [ ] Edge Functions pour les jobs
- [ ] Flux complet: demande → offre → acceptation → complétion

### Milestone 2
- [ ] Paiements Stripe
- [ ] Notifications push
- [ ] Subscriptions temps réel
- [ ] Système d'avis

### Milestone 3
- [ ] Application mobile
- [ ] Chat intégré
- [ ] Avancées analytics

## Contribution

Les contributions sont les bienvenues! Veuillez:

1. Fork le projet
2. Créer une branche pour votre fonctionnalité
3. Commit avec des messages clairs
4. Push vers la branche
5. Ouvrir une Pull Request

## Licence

MIT - voir le fichier LICENSE pour plus de détails

## Contact

Pour toute question ou suggestion, contactez l'équipe JibLi-Service.
