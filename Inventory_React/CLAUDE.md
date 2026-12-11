# Règles de travail

## Portée des modifications

- **Ne modifie que les fichiers explicitement désignés dans mon prompt.**
- Si aucun fichier cible n’est indiqué, ne modifie aucun fichier : demande-moi lesquels cibler.
- N’ajoute, ne supprime, ne renomme ou ne déplace aucun fichier sans mon autorisation explicite.
- Si le correctif nécessaire semble exiger de toucher un fichier non autorisé, arrête-toi et demande mon accord avant de le modifier.

## Correctifs

- **Quick-fix :** fais le plus petit correctif possible pour répondre à la demande.
- Ne refactorise pas, ne reformate pas et ne nettoie pas du code sans nécessité directe.
- Ne modifie pas les comportements ou les zones de code sans rapport avec le problème demandé.
- Respecte les conventions déjà présentes dans le fichier cible.

## Tests et commandes

- **Pas de tests :** ne crée pas, ne modifie pas et ne lance pas de tests.
- **Pas de build :** ne lance aucune commande de build ou de compilation.
- N’exécute pas d’autres commandes susceptibles de modifier des fichiers.
- Si une vérification semble nécessaire, demande mon autorisation avant de la lancer.

## Plan et réponse finale

- **Pas de plan :** ne génère pas de plan d’action avant d’intervenir.
- **Résumé du diff désactivé :** ne fournis pas de résumé des changements.
- Ne relis pas et n’explique pas les fichiers inchangés.
- Dans ta réponse finale, reste minimal et signale uniquement un blocage ou une information indispensable à la suite.

## Consommation de tokens

- Si ma demande, les fichiers à examiner ou le contexte nécessaire semblent susceptibles d’entraîner une consommation importante de tokens, préviens-moi avant de poursuivre.
- Donne une estimation ou explique brièvement ce qui risque d’être coûteux, puis attends mon accord.
- Ne poursuis pas une tâche que tu as identifiée comme très coûteuse en tokens sans mon autorisation.
