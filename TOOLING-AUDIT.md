# Audit outillage & CI/CD — backport depuis `nestjs-profiler-module`

Revue de l'outillage, de l'automatisation, de la CI/CD, de la configuration GitHub et de la
documentation du template, réalisée en reprenant les améliorations éprouvées sur le projet
dérivé [`nestjs-profiler-module`](../nestjs-profiler-module) (lui-même initialisé à partir de ce
template). C'est un livrable ponctuel — à conserver pour référence ou à supprimer après lecture ;
la documentation vivante côté mainteneur est dans [MAINTAINERS.md](MAINTAINERS.md).

## Résumé en une ligne

Le template gagne des **hooks Git** (husky + lint-staged + commitlint), un **contrôle de
résolution de types `attw`**, une **CI durcie** (matrice Node 22/24, `concurrency`, timeouts, gate
`CI` stable, lint des commits et du titre de PR, CodeQL), un **auto-étiquetage des PR**, une
**config GitHub déclarative et auto-synchronisée**, et un **guide mainteneur** consolidé — soit
l'état post-audit du projet dérivé, ramené à un template générique.

## Contexte

Ce template était resté à l'état **pré-audit** : CI mono-job sur Node 22 uniquement, aucun hook
Git, configuration GitHub pilotée par un script interactif (`setup-github.ts`), et quelques
références obsolètes/incohérentes. Le projet dérivé avait depuis corrigé tout cela. L'objectif de
ce backport : que **tout nouveau projet démarre directement sur la base durcie**, sans réintroduire
de spécificités produit.

## Problèmes constatés et résolus

| #   | Domaine         | Problème                                                                                              | Sévérité     | Résolution                                                                                                                 |
| --- | --------------- | ----------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| 1   | DX locale       | Aucun hook Git : ni lint-staged, ni commitlint — les erreurs ne sont vues qu'en CI                    | Manque       | Ajout de husky + `lint-staged.config.mjs` + `commitlint.config.mjs` ; `pre-commit` et `commit-msg`                         |
| 2   | Pré-publication | Pas de contrôle `attw` (Are the Types Wrong ?) — seulement publint + pack:dry-run                     | Manque       | Ajout de `@arethetypeswrong/cli`, script `pnpm attw`, étape dans `quality.yml`                                             |
| 3   | CI/CD           | CI mono-job, Node 22 uniquement, ni `concurrency` ni `timeout-minutes`                                | Durcissement | `ci.yml` restructuré : `verify` + matrice `test` Node 22/24 + `commitlint` + gate agrégé `CI`                              |
| 4   | CI/CD           | Le titre de PR (sujet du squash-merge) n'était jamais lint en Conventional Commit                     | Durcissement | Ajout de `pr-title.yml` (`amannn/action-semantic-pull-request`)                                                            |
| 5   | Sécurité        | Pas d'analyse de code statique                                                                        | Durcissement | Ajout de `codeql.yml` (informatif, ne bloque pas le merge)                                                                 |
| 6   | Automatisation  | Pas d'auto-étiquetage des PR ; le template de PR portait une checklist « Packages impacted » manuelle | Manque       | Ajout de `actions/labeler` + `.github/labeler.yml` + `pr-labeler.yml` ; template de PR allégé                              |
| 7   | Config GitHub   | `setup-github.ts` mêlait config one-time et récurrente dans un script interactif (`scripts/github/*`) | Maint.       | Retiré ; labels/milestones **déclaratifs** (`.github/*.yml`) synchronisés par `repo-config.yml`                            |
| 8   | Ruleset         | Checks requis `lint`/`typecheck`/`test`/`build` — cassés dès que la CI passe en matrice               | Risque       | Bascule vers une surface stable : `CI`, `Package and docs quality checks`, `Validate commit messages`, `Semantic PR title` |
| 9   | Release         | Commit de version non conventionnel + hooks locaux susceptibles de bloquer le commit CI               | Durcissement | `release.yml` : `commit`/`title: chore(release): version packages`, `HUSKY: 0`, `concurrency`, timeout                     |
| 10  | Release         | Auth npm public incomplète (NODE_AUTH_TOKEN non posé hors GitHub Packages)                            | Bug          | Publication npm via **trusted publishing (OIDC)** — aucun token ; `NODE_AUTH_TOKEN` réservé à GitHub Packages              |
| 11  | Templates issue | Les templates appliquaient un label `triage` inexistant (la liste définit `needs triage`)             | Bug          | Les trois templates utilisent désormais `needs triage`                                                                     |
| 12  | Docs            | `CONTRIBUTING.md` conseillait un changeset **major** pour un breaking, en contradiction avec le guard | Bug          | Réécrit en « minor + note `BREAKING:` » ; politique consultative, `major` réservé au passage v1                            |
| 13  | Docs            | `SECURITY.md` reposait sur un e-mail placeholder (`security@example.com`)                             | Process      | Bascule vers les **GitHub Security Advisories** (URL placeholder réécrite par `setup-project`)                             |
| 14  | Docs            | Pas de guide mainteneur consolidé (release, automatisation, setup one-time éparpillés)                | Manque       | Ajout de `MAINTAINERS.md` ; mise à jour de `README.md`, `AGENTS.md`, `setup-project.ts`                                    |
| 15  | Release         | Le garde `ALLOW_MAJOR_BUMPS` bloquait les breaking changes, pourtant légitimes en alpha               | Process      | Flux **alpha-first** : garde supprimé, PR de version continue, publication opt-in (`NPM_PUBLISH_ENABLED`)                  |

## Non repris (intentionnel)

Spécificités du projet dérivé, hors périmètre d'un template générique :

- **`docker-compose.yml` + scripts `docker:*`** : l'exemple du dérivé avait besoin de
  Postgres/Mongo ; l'exemple du template n'a pas de base de données.
- **Groupe Changesets `fixed` + `scripts/changesets/fill-synced-changelog.ts` + `changeset:sync-changelog`** :
  versionnage en lockstep des 11 packages du dérivé. Le template conserve un **versionnage
  indépendant** (`.changeset/config.json` : `fixed: []`).
- **Groupe Dependabot `graphql`** et **skill `update-profiler-screenshots`** : propres au produit.
- **Registre npm figé / suppression du repli GitHub Packages** : le template reste
  **configurable** (`NPM_REGISTRY_URL`, `NPM_PUBLISH_ENABLED`).
- **Passage de la doc en anglais uniquement / suppression de `deploy-docs.yml`** : le template
  reste bilingue (`fr`/`en`) et garde son workflow de déploiement docs.

## Ce qui a été ajouté / modifié (par domaine)

- **DX locale :** `.husky/pre-commit` (lint-staged + typecheck), `.husky/commit-msg` (commitlint),
  `lint-staged.config.mjs`, `commitlint.config.mjs` ; devDeps husky / lint-staged / @commitlint/\* /
  @arethetypeswrong/cli ; scripts `prepare` et `attw`.
- **CI/CD :** `ci.yml` (verify + matrice Node 22/24 + commitlint + gate `CI`) ; `quality.yml`
  (+ étape `attw`) ; `release.yml` durci et repensé : flux alpha-first, PR de version continue,
  publication opt-in via trusted publishing OIDC ; suppression du garde `changeset:guard-major` ;
  nouveaux `codeql.yml`, `pr-title.yml`, `pr-labeler.yml` ; `concurrency` + `timeout-minutes` partout.
- **Config GitHub :** `.github/labels.yml`, `.github/milestones.yml`, `.github/rulesets.json`,
  `.github/labeler.yml`, `.github/workflows/repo-config.yml` ; suppression de `scripts/setup-github.ts`
  et `scripts/github/*.json` ; correction des templates d'issue (`needs triage`) et allègement du
  template de PR.
- **Docs :** nouveau `MAINTAINERS.md` ; mise à jour de `CONTRIBUTING.md`, `SECURITY.md`,
  `README.md`, `AGENTS.md`, `scripts/setup-project.ts` ; ce compte rendu.

## Actions manuelles (impossibles depuis le code)

À réaliser dans le dépôt cible avec un `gh` admin (`gh auth login`), `OWNER/REPO` = votre dépôt.
Détail complet dans [MAINTAINERS.md](MAINTAINERS.md).

1. **npm :** première publication manuelle (`npm login` + `pnpm release`), puis configurer le
   **trusted publisher** sur npmjs.com pour chaque package publié.
2. **Ruleset :** appliquer la définition committée :
   `gh api --method POST /repos/OWNER/REPO/rulesets --input .github/rulesets.json`.
3. **Réglages dépôt :** `delete_branch_on_merge`, `allow_auto_merge`.
4. **Variables :** `NPM_PUBLISH_ENABLED=true` une fois le trusted publishing configuré.
5. **Labels/milestones :** lancer une fois le workflow **Repository config**.

## Vérification

Exécuté localement (Node 22 et 24, pnpm 10) :

- `pnpm install` (installe les hooks via `prepare`), `pnpm format:check`, `pnpm lint`,
  `pnpm typecheck`, `pnpm test`, `pnpm build`.
- Gates de publication : `pnpm publint`, `pnpm pack:dry-run`, `pnpm attw`.
- Validité YAML/JSON de tous les workflows et fichiers `.github/*` ; balayage des références
  obsolètes propre (`setup-github`, `scripts/github`, `security@example.com`, label `triage`).

Non vérifiable localement (nécessite GitHub/npm) : exécution des workflows au push/PR, synchro
labels/milestones, application du ruleset, CodeQL, publication npm.
