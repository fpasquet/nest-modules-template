# Audit outillage & CI/CD — backport depuis `nestjs-profiler-module`

Revue de l'outillage, de l'automatisation, de la CI/CD, de la configuration GitHub et de la
documentation du template, réalisée en reprenant les améliorations éprouvées sur le projet
dérivé [`nestjs-profiler-module`](../nestjs-profiler-module) (lui-même initialisé à partir de ce
template). C'est un livrable ponctuel — à conserver pour référence ou à supprimer après lecture ;
la documentation vivante côté mainteneur est dans [MAINTAINERS.md](MAINTAINERS.md).

Le document couvre **deux passes** : la [première](#première-passe) a ramené le template au
niveau post-audit du projet dérivé ; la [seconde](#deuxième-passe) reprend ce que le dérivé a
gagné depuis (runtime, montées d'actions, release Changesets v2, e2e, couverture, SEO des docs).
Quand les deux se contredisent, **la seconde passe fait foi**.

## Résumé en deux lignes

**Première passe :** le template gagne des **hooks Git** (husky + lint-staged + commitlint), un
**contrôle de résolution de types `attw`**, une **CI durcie** (matrice Node, `concurrency`,
timeouts, gate `CI` stable, lint des commits et du titre de PR, CodeQL), un **auto-étiquetage des
PR**, une **config GitHub déclarative et auto-synchronisée** et un **guide mainteneur** consolidé.

**Deuxième passe :** il passe à **Node 24/26 + pnpm 11**, met toutes les **actions GitHub** à
leur majeure courante (dont `changesets/action@v2`), gagne une **suite e2e** et son job CI, la
**remontée de couverture** (Codecov, opt-in), un **contrôle des exports publics documentés**, un
**TypeScript et un ESLint réellement stricts**, `@repo/build` à la place de `rimraf`, et un site
de documentation avec **recherche et surface SEO complète** (sitemap, robots, Open Graph, JSON-LD,
404), désormais rédigé en **anglais seul** mais toujours prêt pour l'i18n.

## Première passe

### Contexte

Ce template était resté à l'état **pré-audit** : CI mono-job sur Node 22 uniquement, aucun hook
Git, configuration GitHub pilotée par un script interactif (`setup-github.ts`), et quelques
références obsolètes/incohérentes. Le projet dérivé avait depuis corrigé tout cela. L'objectif de
ce backport : que **tout nouveau projet démarre directement sur la base durcie**, sans réintroduire
de spécificités produit.

### Problèmes constatés et résolus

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

### Non repris (intentionnel)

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
  reste bilingue (`fr`/`en`) et garde son workflow de déploiement docs. _(Décision revue en
  deuxième passe : la doc passe en anglais seul, cf. point 26.)_

### Ce qui a été ajouté / modifié (par domaine)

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

### Actions manuelles (impossibles depuis le code)

À réaliser dans le dépôt cible avec un `gh` admin (`gh auth login`), `OWNER/REPO` = votre dépôt.
Détail complet dans [MAINTAINERS.md](MAINTAINERS.md).

1. **npm :** première publication manuelle (`npm login` + `pnpm release`), puis configurer le
   **trusted publisher** sur npmjs.com pour chaque package publié.
2. **Ruleset :** appliquer la définition committée :
   `gh api --method POST /repos/OWNER/REPO/rulesets --input .github/rulesets.json`.
3. **Réglages dépôt :** `delete_branch_on_merge`, `allow_auto_merge`.
4. **Variables :** `NPM_PUBLISH_ENABLED=true` une fois le trusted publishing configuré.
5. **Labels/milestones :** lancer une fois le workflow **Repository config**.

### Vérification

Exécuté localement (Node 22 et 24, pnpm 10) :

- `pnpm install` (installe les hooks via `prepare`), `pnpm format:check`, `pnpm lint`,
  `pnpm typecheck`, `pnpm test`, `pnpm build`.
- Gates de publication : `pnpm publint`, `pnpm pack:dry-run`, `pnpm attw`.
- Validité YAML/JSON de tous les workflows et fichiers `.github/*` ; balayage des références
  obsolètes propre (`setup-github`, `scripts/github`, `security@example.com`, label `triage`).

Non vérifiable localement (nécessite GitHub/npm) : exécution des workflows au push/PR, synchro
labels/milestones, application du ruleset, CodeQL, publication npm.

---

## Deuxième passe

### Contexte

Trois mois plus tard, le projet dérivé avait continué d'évoluer : passage à Node 24/26 et
pnpm 11, montée de toutes les actions GitHub à leur majeure courante, `changesets/action@v2`,
suite end-to-end, remontée de couverture, et une refonte SEO/recherche du site de documentation.
Cette passe ramène tout ce qui est génériquement utile, en écartant à nouveau le spécifique
produit.

### Problèmes constatés et résolus

| #   | Domaine    | Problème                                                                                                        | Sévérité     | Résolution                                                                                                                                   |
| --- | ---------- | --------------------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Runtime    | CI et `engines` sur Node 22, plancher devenu inutilement bas                                                    | Durcissement | Matrice **Node 24/26** (build, lint, release et e2e sur 24), `engines.node: >=24.0.0`, `packageManager: pnpm@11.9.0`                         |
| 2   | Install    | `onlyBuiltDependencies` (pnpm 10) — syntaxe remplacée en pnpm 11                                                | Maint.       | Bascule vers `allowBuilds` dans `pnpm-workspace.yaml` : allow-list explicite des scripts d'installation                                      |
| 3   | CI         | Actions majeures en retard : `checkout@v6`, `setup-node@v6`, `codeql-action@v3`, `labeler@v5`, `semantic-pr@v5` | Durcissement | Montée en `@v7` / `@v7` / `@v4` / `@v7` / `@v6` (+ `ghaction-github-labeler@v6`), timeouts resserrés partout                                 |
| 4   | Release    | `changesets/action@v1` — la v2 renomme toutes les entrées et **ne crée plus** releases ni tags par défaut       | Bug          | `@v2` avec `github-token` / `version-script` / `publish-script` / `commit-message` / `pr-title`, `create-github-releases` et `push-git-tags` |
| 5   | Release    | `changeset publish --tag` est refusé en mode prerelease (« custom tag is not allowed in pre mode »)             | Bug          | `scripts/changesets/publish.ts` ne passe `--tag` qu'en stable et journalise le comportement en mode pre                                      |
| 6   | Release    | Provenance npm non demandée explicitement                                                                       | Durcissement | `NPM_CONFIG_PROVENANCE: true` (publication OIDC opt-in conservée via `NPM_PUBLISH_ENABLED`)                                                  |
| 7   | Tests      | Aucun test end-to-end : rien n'exerçait un package comme le fait un consommateur                                | Manque       | Suite `examples/api/test/*.e2e-spec.ts` (Jest + supertest), tâche turbo `test:e2e`, script racine, job **E2E** dans `ci.yml`                 |
| 8   | Couverture | `test:cov` produisait des rapports que personne ne lisait                                                       | Manque       | `codecov.yml` (un flag par package, seuil 90 %) + upload par package, **sauté** si `CODECOV_TOKEN` est absent (forks)                        |
| 9   | Qualité    | Un export public non documenté pouvait passer la revue — coûteux à retirer après publication                    | Manque       | `scripts/check-api-reference-exports.ts` + `pnpm check:api-exports` + étape dans `quality.yml`                                               |
| 10  | TypeScript | `base.json` n'activait que `strictNullChecks`, avec `noImplicitAny: false` et `strictBindCallApply: false`      | Durcissement | `strict: true` + `noUncheckedIndexedAccess`, suppression des désactivations                                                                  |
| 11  | ESLint     | Règles type-aware en `warn`, aucun garde-fou de complexité                                                      | Durcissement | Passage en `error` + `no-console`, `complexity`, `max-params`, `max-depth`, `max-lines-per-function`… ; assoupli pour les specs et le JSX    |
| 12  | ESLint     | Les fichiers de config outillage (`*.config.cjs`) cassaient le lint (hors `tsconfig`)                           | Bug          | Ajoutés aux `ignores` du preset `nestjs`                                                                                                     |
| 13  | Jest       | Fuseau horaire dépendant de la machine ; specifiers ESM `.js` non résolus vers les sources                      | Bug          | `TZ=Europe/Paris`, `moduleNameMapper` qui retire `.js`, émission CJS forcée dans le preset                                                   |
| 14  | Outillage  | `rimraf` en devDependency de chaque workspace pour un simple `rm -rf`                                           | Maint.       | Nouveau preset privé `@repo/build` : `repo-build` (clean + `tsc -p tsconfig.build.json`) et `repo-clean`                                     |
| 15  | Changesets | Schéma 3.1.1, `docs` absent de `ignore`, bumps de pairs déclenchés même dans la plage                           | Maint.       | Schéma 4.0.0, `ignore` complété (`docs`, `@repo/build`), `onlyUpdatePeerDependentsWhenOutOfRange`                                            |
| 16  | Docs       | La recherche était **désactivée** (`searchToggle: { enabled: false }`)                                          | Manque       | Route `app/api/search/route.ts` (Orama auto-hébergé) et toggle réactivé                                                                      |
| 17  | Docs       | Aucune surface SEO : ni `sitemap.xml`, ni `robots.txt`, ni Open Graph, ni JSON-LD, ni page 404                  | Manque       | `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx` + route `og/…` + `lib/og-template.tsx`, `lib/json-ld.tsx`, pages `not-found`    |
| 18  | Docs       | `page-actions` et `github-info` étaient recopiés dans `components/`                                             | Maint.       | Remplacés par les composants publics de `fumadocs-ui` 16.15 (`layouts/docs/page`, `components/github-info`)                                  |
| 19  | Docs       | La page d'accueil redirigeait `fr` vers `/docs` (donc vers l'anglais), à l'envers de `defaultLanguage`          | Bug          | Redirection dérivée de `i18n.defaultLanguage` ; identité du site centralisée dans `docs/lib/constants.ts`                                    |
| 20  | Docs       | Hydratation cassée sur la locale par défaut (`/en/docs/x` au build vs `/docs/x` côté client)                    | Bug          | `LocaleNormalizedFramework` : `usePathname` qui retire le préfixe de la locale par défaut                                                    |
| 21  | Docs       | Le matcher du proxy i18n interceptait les routes statiques (`llms.*`, OG, sitemap)                              | Bug          | Matcher qui exclut `api`, `_next`, `og/`, `opengraph-image` et tout chemin avec extension                                                    |
| 22  | Docs       | `llms(source).index()` est devenu asynchrone (fumadocs-core ≥ 16.15.5) → `Response` d'une `Promise`             | Bug          | Route `llms.txt` passée en `async` + `await`                                                                                                 |
| 23  | Docs       | `zod` en `^4.5.4` remontait en 4.6.x et faisait dépasser la heap à `tsc` (OOM au typecheck)                     | Bug          | Version **épinglée** à `4.5.4`, comme dans le projet dérivé                                                                                  |
| 24  | Docs       | Dates de modification inexistantes ; pas de surcharge SEO par page                                              | Manque       | Plugin `last-modified` (git) et champ de frontmatter `seo` optionnel (`title` / `description`)                                               |
| 25  | Process    | Le template de PR invoquait encore un garde `major` supprimé lors de la première passe                          | Bug          | Aligné sur `CONTRIBUTING.md` (minor + note `BREAKING:` en `0.x`, `major` réservé au v1)                                                      |
| 26  | Docs       | Doc bilingue : chaque page existait en double (`<page>.mdx` fr + `<page>.en.mdx`), avec dérive garantie         | Maint.       | **Anglais seul**, suffixe `.en.mdx` et plomberie i18n conservés : plus de doublon, et l'ajout d'une langue reste purement additif            |

### Non repris (intentionnel)

- **Job e2e avec services Docker** (Postgres/Mongo) et scripts `docker:*` : l'exemple du
  template n'a pas de base de données ; son job e2e tourne sans service.
- **Plugins remark d'inclusion des READMEs** (`remarkStripRawHtml`, `remarkLocalScreenshots`,
  `remarkReadmeLinks`…), langage Shiki `ejs`, `shiki` en dépendance : liés au produit dérivé,
  qui publie ses READMEs comme pages de docs.
- **Landing page marketing, footer d'entreprise, logo, polices auto-hébergées pour l'UI** :
  le template garde une accueil qui redirige vers la documentation.
- **`scripts/sync-skill-references.ts`, `generate-profiler-screenshots.ts`, groupe Dependabot
  `graphql`, `linked` Changesets, overrides de sécurité** : propres au dérivé.
- **Suppression de la plomberie i18n** : le dérivé n'a plus qu'une langue _et_ ne prévoit pas
  d'en ajouter. Le template garde le segment de route `[lang]`, `docs/lib/i18n.ts`, le suffixe
  `.en.mdx` et `messages/en.json` — écrire une seule langue évite la duplication, et en ajouter
  une plus tard se fait sans toucher une route (cf. point 26).

### Vérification

Exécuté localement (Node 24, pnpm 11.9) :

- `pnpm install`, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`,
  `pnpm test:e2e`, `pnpm build` (site de documentation compris — toutes les nouvelles routes
  sont bien générées : `sitemap.xml`, `robots.txt`, `opengraph-image`, `og/…`, `api/search`).
- Gates de publication : `pnpm publint`, `pnpm pack:dry-run`, `pnpm attw`,
  `pnpm check:api-exports`.

Non vérifiable localement : exécution des workflows, upload Codecov, publication npm,
déploiement Vercel.
