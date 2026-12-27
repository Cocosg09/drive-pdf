<div align="center">

<img src="docs/icon.png" width="128" height="128" alt="Icône Drive → PDF">

# Drive → PDF

**Un clic droit dans Google Drive, et le fichier arrive en PDF ou en Markdown.**<br>
Sans l'ouvrir, un par un ou toute une sélection.

[![Télécharger](https://img.shields.io/github/v/release/Cocosg09/drive-pdf?label=T%C3%A9l%C3%A9charger&style=for-the-badge&color=e5372b&logo=googlechrome&logoColor=white)](https://github.com/Cocosg09/drive-pdf/releases/latest)

![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-111827?style=flat-square&logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-sans%20d%C3%A9pendance-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Licence MIT](https://img.shields.io/badge/licence-MIT-22c55e?style=flat-square)

<br>

<img src="docs/hero.svg" width="100%" alt="Le menu clic droit avec les options Télécharger en PDF et Télécharger en Markdown en haut">

</div>

---

## Installation

1. Télécharge le `.zip` de la [dernière version](https://github.com/Cocosg09/drive-pdf/releases/latest) et décompresse-le dans un dossier que tu gardes : Chrome charge l'extension depuis cet emplacement.
2. Ouvre `chrome://extensions` et active le **Mode développeur**, en haut à droite.
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier `drive-pdf`.
4. Recharge les onglets Google Drive déjà ouverts.

## Utilisation

| Action | Résultat |
| :-- | :-- |
| Clic droit sur un fichier → **Télécharger en PDF** | Télécharge ce fichier |
| Clic droit sur un Google Doc → **Télécharger en Markdown** | Télécharge ce document en `.md` |
| Clic droit sur une sélection | Télécharge tous les fichiers sélectionnés |
| Bouton <kbd>⋮</kbd> d'une ligne | Affiche les mêmes options |
| <kbd>Alt</kbd> <kbd>⇧</kbd> <kbd>P</kbd> | Télécharge la sélection en PDF (modifiable dans `chrome://extensions/shortcuts`) |

## Fichiers pris en charge

| Type | PDF | Markdown |
| :-- | :-- | :-- |
| Google Docs | Oui | Oui |
| Google Sheets, Slides, Drawings | Oui | Non proposé par Google |
| PDF | Téléchargé tel quel | – |
| Word, Excel, PowerPoint, OpenDocument | Conversion tentée par Google, non garantie | – |
| Dossiers, images, vidéos, archives | Non pris en charge, un message le signale | – |

Dans une sélection mixte, l'option Markdown ne télécharge que les Google Docs.

Les Sheets sortent en A4 portrait, ajustés à la largeur et sans quadrillage.

## Confidentialité

Détails dans la [politique de confidentialité](CONFIDENTIALITE.md). L'extension ne collecte rien et n'envoie rien à un serveur tiers. Elle utilise les liens d'export de Google avec la session déjà ouverte dans le navigateur : pas de compte, pas de clé API.

| Autorisation | Pourquoi |
| :-- | :-- |
| `downloads` | Enregistrer les fichiers |
| `drive.google.com` | Ajouter l'option au menu et lire l'identifiant et le type des fichiers |
| `docs.google.com` | Demander l'export en PDF ou en Markdown |
| `*.googleusercontent.com`, `drive.usercontent.google.com` | Domaines vers lesquels Google redirige les téléchargements |

## Limites

Les options s'insèrent dans le menu de Google Drive. Si Google modifie sa page, elles peuvent disparaître ou ne plus reconnaître certains fichiers. La reconnaissance du type est prévue pour Drive en français et en anglais.

## Licence

[MIT](LICENSE). Projet indépendant, non affilié à Google. Google Drive est une marque de Google LLC.
