# 🗂️ Hazel pour Windows

Application Windows qui range automatiquement le dossier **Téléchargements** selon des règles que vous définissez (inspirée de [Hazel](https://www.noodlesoft.com/) sur macOS).

## Aperçu
![Capture d’écran de Hazel pour Windows](docs/screenshot.png)

## Fonctions
- Règles : extension, nom contenant un mot, taille, ancienneté
- Actions : déplacer, déplacer avec préfixe de date, mettre à la corbeille
- Surveillance toutes les minutes, icône dans la zone de notification
- Mode test (sans rien déplacer) et journal des actions
- Démarrage automatique avec Windows (option)
- Ne remplace jamais un fichier existant ; ignore les téléchargements en cours

## Télécharger
Rendez-vous dans l’onglet **Releases** et téléchargez le fichier `.exe`.

## Lancer en développement
```
npm install
npm start
```

## Compiler l’installateur
```
npm run dist
```
Le fichier se trouve dans `dist/`. Sur GitHub, l’onglet **Actions → Build Windows → Run workflow** le compile automatiquement ; pour publier une version, créez un tag `v1.0.0`.

## Licence
MIT
