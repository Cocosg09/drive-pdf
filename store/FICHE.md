# Fiche Chrome Web Store

Textes à copier dans le [tableau de bord développeur](https://chrome.google.com/webstore/devconsole).

## Onglet « Fiche du Store » / Store listing

- **Titre et résumé** : repris automatiquement du manifest
- **Catégorie** : Outils
- **Langue** : Français
- **Icône** : `extension/icons/128.png`
- **Captures d'écran** : `store/capture-1.jpg`, `store/capture-2.jpg` (1280 × 800)
- **Petite image promotionnelle** : `store/vignette.jpg` (440 × 280)
- **Site web** : https://corentinsg.ovh/applis/#drive-pdf
- **Assistance** : https://github.com/Cocosg09/drive-pdf/issues

**Description**

```
Téléchargez vos fichiers Google Drive en PDF ou en Markdown d'un clic droit, sans les ouvrir.

COMMENT ÇA MARCHE
• Clic droit sur un fichier dans Google Drive, puis « Télécharger en PDF »
• Sur un Google Doc, « Télécharger en Markdown » est aussi proposé
• Sélectionnez plusieurs fichiers pour tous les télécharger en une fois
• Raccourci clavier : Alt + Maj + P pour télécharger la sélection en PDF

FICHIERS PRIS EN CHARGE
• Google Docs : PDF et Markdown (.md)
• Google Sheets, Slides et Drawings : PDF
• PDF : téléchargés tels quels
• Word, Excel, PowerPoint : conversion en PDF tentée par Google, sans garantie
Les dossiers, images, vidéos et archives ne sont pas convertis.

CONFIDENTIALITÉ
Aucune collecte de données, aucun compte à créer, aucune publicité. L'extension utilise les liens d'export de Google avec votre session déjà ouverte. Le code source est public.

BON À SAVOIR
L'extension fonctionne avec Google Drive en français et en anglais. Rechargez vos onglets Google Drive après l'installation.

Google Drive est une marque de Google LLC. L'utilisation de cette marque est soumise aux autorisations de Google. Projet indépendant, non affilié à Google.
```

## Onglet « Confidentialité » / Privacy

**Objectif unique**

```
Télécharger en PDF ou en Markdown les fichiers que l'utilisateur choisit dans Google Drive, depuis le menu clic droit, sans les ouvrir.
```

**Justification de `downloads`**

```
Enregistrer sur l'ordinateur de l'utilisateur les fichiers PDF ou Markdown qu'il a demandés depuis le menu de Google Drive.
```

**Justification des autorisations d'hôte**

```
drive.google.com : ajouter les options au menu clic droit, lire l'identifiant et le type des fichiers choisis, et télécharger les PDF.
docs.google.com : demander l'export en PDF ou en Markdown des fichiers choisis.
drive.usercontent.google.com et *.googleusercontent.com : Google redirige les exports vers ces domaines, avec un sous-domaine variable (par exemple doc-0s-24-docstext.googleusercontent.com). L'accès sert à vérifier que la réponse est bien un PDF avant de lancer le téléchargement. Aucune autre donnée n'y est lue.
```

**Code distant** : Non, je n'utilise pas de code distant.

**Utilisation des données** : cocher « Contenu du site Web » (l'extension lit localement l'identifiant, le nom et le type des fichiers), puis les trois certifications après les avoir lues.

**Règles de confidentialité** : https://github.com/Cocosg09/drive-pdf/blob/main/CONFIDENTIALITE.md

## Onglet « Distribution »

- **Visibilité** : Non répertoriée
- **Régions** : toutes, ou France seulement
- **Paiements** : gratuit

## Onglet « Instructions de test »

```
Aucun identifiant fourni : l'extension fonctionne avec n'importe quel compte Google.
1. Ouvrir https://drive.google.com avec l'interface en français ou en anglais.
2. Créer ou choisir un Google Doc.
3. Faire un clic droit dessus : « Télécharger en PDF » et « Télécharger en Markdown » apparaissent en haut du menu.
4. Cliquer sur l'une des options : le fichier est enregistré dans les téléchargements.
```
