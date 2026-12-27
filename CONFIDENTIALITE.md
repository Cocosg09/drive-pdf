# Politique de confidentialité

Extension : **Téléchargement PDF et Markdown pour Google Drive™** (Drive → PDF)
Dernière mise à jour : 27 décembre 2026

## En bref

L'extension ne collecte, ne conserve, ne vend et ne partage aucune donnée. Elle n'a ni serveur, ni compte, ni mesure d'audience, ni publicité.

## Données traitées

Quand vous ouvrez le menu d'un fichier dans Google Drive, ou utilisez le raccourci clavier, l'extension lit dans la page :

- l'identifiant du fichier ;
- ses libellés (nom et type), pour savoir s'il s'agit d'un Google Doc, d'un PDF, etc. ;
- le numéro du compte Google actif dans l'adresse de la page (par exemple `0` ou `1`), jamais votre adresse e-mail.

Ces informations restent en mémoire dans votre navigateur, le temps du téléchargement. Rien n'est enregistré par l'extension.

## Où vont les données

L'identifiant du fichier et le numéro de compte sont envoyés uniquement à Google (`drive.google.com`, `docs.google.com` et les domaines vers lesquels Google redirige, comme `googleusercontent.com`), en HTTPS, pour demander le fichier. Votre session Google déjà ouverte est utilisée par le navigateur ; l'extension ne lit pas vos cookies ni votre mot de passe.

Pour certains types de fichiers, l'extension interroge d'abord Google pour vérifier que la conversion est possible. Elle ne lit que le statut et le format de la réponse, pas le contenu du document. Le fichier est ensuite enregistré par Chrome dans vos téléchargements.

## Utilisation limitée

L'utilisation des informations reçues respecte le [règlement du Chrome Web Store sur les données utilisateur](https://developer.chrome.com/docs/webstore/program-policies/limited-use), y compris les exigences d'utilisation limitée (« Limited Use »). Elles servent uniquement à télécharger les fichiers que vous choisissez.

## Contact

Pour toute question, ouvrez un ticket sur [GitHub](https://github.com/Cocosg09/drive-pdf/issues). Toute modification de cette politique sera publiée sur cette page.

Google Drive est une marque de Google LLC. Projet indépendant, non affilié à Google.
