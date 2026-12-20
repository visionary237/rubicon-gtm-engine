# RUBICON × AssessFirst — démonstration indépendante
**20 décembre 2026 — prototype, pas une mission ni une intégration AssessFirst.**

## Démarrage en deux commandes
Depuis la racine du dépôt, Node.js >=20 et Python 3 :
```bash
node examples/assessfirst/demo.cjs
npm test
```
Le script produit `output/input.json`, `output/decisions.json`, `output/accounts.csv` (séparateur ;), `output/roadmap.md`. Il ne requiert ni installation de package, ni clé API, ni compte externe. Le mode est mock, les domaines .example et .invalid sont réservés aux simulations. Pour visualiser dans n8n : [workflow](https://n8n-rlbt.srv2198140.hstgr.cloud/workflow/r4zTOjN759qveJoi), cliquer Execute workflow (manuel), ouvrir le dernier nœud. Ne pas publier.

## Le problème commercial
Hypothèse indépendante : cibler des cabinets de recrutement B2B français ayant des besoins d'évaluation homogène. Il ne s'agit pas de l'ICP officiel d'AssessFirst. L'offre est inspirée de la solution publique d'évaluation du potentiel (personnalité, motivations, capacités cognitives), pas de données internes.
Sources publiques : https://www.assessfirst.com/fr/qui-sommes-nous ; https://www.assessfirst.com/fr/solutions/predict-performance.
Les dix cabinets, rôles, interactions, signaux, preuves, scores et représentants sont fictifs. L'offre réelle n'est pas commercialisée par ce script.

## Lire le flux
1. Input : configuration, dix comptes, cinq contacts fictifs, deux commerciaux, une offre ; rubric ICP (secteur /40, taille /30, récurrence /30) renseignée dans le fixture.
2. Qualification : règles et validation humaine simulée ; compte inconnu/partiel -> revue, concurrent/trop faible -> exclusion. Le moteur ne collecte ni ne vérifie de preuve réelle dans ce scénario.
3. Matching : dictionnaire de fonctions -> rôle d'achat ; score offre = 50% problème + 30% secteur + 20% rôle. Une preuve absente est signalée et vaut 0.
4. Opportunité : 45% ICP + 25% persona + 30% timing ; timing dépend de signaux datés. Une relance promise est prioritaire. Ce score ne représente pas une probabilité de conversion.
5. Attribution : le moteur applique capacité, expertise, langue et propriété du contact AVANT la priorité. Puis un classement glouton, non optimal globalement, attribue la tâche.
6. Export : CSV des dix comptes, JSON détaillé avec les contributions et roadmap. Toutes les lignes nécessitent validation humaine ; aucune n'autorise une exécution.

## Résultat effectivement calculé
6 comptes éligibles, 2 en validation, 2 exclus. 4 contacts sélectionnés, 1 opt-out ; 3 actions planifiées (1 relance, 2 nouveaux emails fictifs), 2 demandes d'enrichissement bloquées par solde nul. Aucun email, appel, écriture CRM ou dépense.

Alpha : ICP 100, persona 90, timing 49,75 -> 45 + 22,5 + 14,93 = 82,43. Matching commercial A : 95×0,55 + 90×0,30 + 90×0,15 = 92,75. Priorité : 45,34 + 27,83 + 15 (relance promise) = 88,17.
Bravo est ensuite attribué à A. Charlie est attribué à B : A a épuisé sa capacité de 20 min ; Charlie manque de preuves du besoin et de timing, donc revue humaine indispensable même si le moteur suggère un email.
Juliett a un ICP de 95 mais une opposition au niveau contact : aucune action de prospection. Delta et Echo n'ont pas de coordonnées exploitables : devis simulés mais bloqués.

## Audit vérifié
- Base GitHub : fb96b0d8f6ce113d3cd2d37f8e780140ce0fdda1 ; fichiers nécessaires récupérés par API, pas de clone intégral (accès git direct indisponible).
- 26 tests JS + 5 Python d'origine réussis ; 3 tests JS supplémentaires réussis (29 JS + 5 Python au total), Node 24.24.0, Python 3.12.16.
- Quatre workflows historiques n8n inactifs, historique d'exécution non visible : Daily Revenue Run (LIVE) 32 nœuds, Daily Revenue Run (demo) 13, Community V1 4, Quantaflow Portfolio 3.
- LIVE contient le formulaire, appels HTTP et Gemini : pas exécuté, pas activé. Aucun changement sur les quatre workflows.
- Nouveau workflow mock 4 nœuds validé, sans credential et sans réseau, exécution manuelle 134 réussie. Le fichier CSV retourné par n8n correspond à la sortie locale.
- Limites : scores et seuils non calibrés, données fictives, aucune validation de fournisseurs ou CRM live, aucune vraie mesure de revenus. Le moteur accepte channel=email sans vérifier une adresse réelle, et peut suggérer une action sans preuve de problème (Charlie) ; à traiter avant intégration réelle. Planning n'intègre pas les calendriers réels et la clôture admin n'entre pas dans la capacité commerciale. Aucune donnée AssessFirst privée.
- La méthode de qualification du projet d'origine s'inspire d'Outbound Blueprint (Valentin Morterol / Scalon, MIT) ; ne pas revendiquer une invention de toutes les méthodes. Travail assisté par IA ; distinguer ce que l'on comprend, teste, adapte et ce qui a été généré.

## Pitch de 90 secondes
« Je me suis demandé comment transformer des données CRM en décisions commerciales exploitables. J'ai repris Rubicon, un prototype de moteur de décision avec règles explicables, et l'ai appliqué à un scénario indépendant inspiré d'AssessFirst. Le moteur prend des comptes, un catalogue, des contacts et des capacités commerciales en entrée. Il qualifie les entreprises avant de planifier l'enrichissement, calcule le fit de l'offre et propose la prochaine action. Ici, Alpha passe en premier parce qu'une relance est promise, et Charlie est affecté à B car A n'a plus de capacité. Les comptes incertains passent en revue, le contact opposé est bloqué et aucun budget n'est engagé. Les dix comptes sont fictifs : je démontre une logique technique et un contrôle de processus, pas un taux de conversion. Les 34 tests passent et le scénario est exécutable localement et dans n8n. Pour une mise en production, je vérifierais les données, connecterais le CRM avec autorisation et mesurerais le taux de rendez-vous tenus, le coût par rendez-vous et les conversions par segment. »

## Questions à maîtriser
- CRM vs Rubicon : le CRM détient l'historique ; Rubicon calcule les recommandations.
- Pourquoi JavaScript ? Un moteur pur, réutilisable en CLI et Code node n8n, testable hors réseau.
- Pourquoi n8n ? Visualiser/orchestrer les entrées, la décision et la sortie ; un workflow n'est pas en soi une preuve de performance.
- Pourquoi des scores ? Prioriser de façon explicable, pas prédire le revenu ; valider via cohortes et expériences.
- Pourquoi une validation ? Les données sont parfois incomplètes ; les décisions commerciales restent humaines.
- Si l'on double le poids timing ? Hypothèse à tester : modifier la configuration, comparer, vérifier les effets, ne pas optimiser sur les seuls dix exemples.

## Critère de fin
Savoir lancer le script, ouvrir 3 nœuds n8n, expliquer Alpha/Charlie/Juliett sans lire le code et dire ce qui n'est pas connecté. Candidater sans attendre un SaaS complet.
