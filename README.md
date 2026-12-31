# Critère - tri de CV anonyme
Critère classe des CV par rapport à une offre d'emploi, **sans tenir compte du nom, de l'âge, du genre ou de la photo**. Le score repose uniquement sur les compétences requises, les compétences souhaitées, le diplôme et l'expérience.

L'application fonctionne sur votre ordinateur, en français ou en anglais (bouton **FR / EN**). Les fichiers ne sont envoyés à aucun serveur externe.

Cette application est réalisé dans le cadre du module: Compétances digitals et numériques, cycle d'ingénieur en Informatique - ENSET Par:
- BELHOU Yassir
- ELQadi Mohammed

## Démarrage rapide

**1. Installez [Python](https://www.python.org/downloads/) 3.10 ou plus récent.** Sous Windows, cochez « Add python.exe to PATH » pendant l'installation.

**2. Lancez l'application :**

- **Windows** : double-cliquez sur `start.bat`.
- **macOS / Linux** : ouvrez un terminal dans le dossier du projet et tapez `bash start.sh`.

Le premier lancement installe les dépendances (connexion internet nécessaire). Le navigateur s'ouvre ensuite sur <http://127.0.0.1:5000>.

**3. Pour arrêter**, appuyez sur `Ctrl+C` dans le terminal ou fermez sa fenêtre.

## Utilisation

1. Cliquez sur **FR** pour passer l'interface en français.
2. Dans **Fichiers**, ajoutez des CV, puis une offre d'emploi (fichier ou texte collé).
3. Dans **Candidats**, consultez le classement. Vous pouvez comparer des profils, voir les **Preuves**, **Corriger** une information mal lue ou exporter en CSV.

Pour de meilleurs résultats, rédigez l'offre sous cette forme :

```text
Compétences requises : Python, SQL, apprentissage automatique
Compétences souhaitées : Git, Docker
Diplôme : Master
Expérience : 2 ans
```

Une compétence inconnue peut être ajoutée depuis l'**Aperçu**. Les pondérations et les synonymes se règlent dans **Paramètres**.

**Formats acceptés :** PDF, DOCX, ODT, DOC, RTF, TXT, MD, PNG et JPG (100 Mo maximum par envoi).

## Outils facultatifs

Les PDF contenant du texte, les DOCX, ODT, TXT et MD ne demandent rien de plus.

| Besoin | Outil | Windows | macOS | Ubuntu / Debian |
|---|---|---|---|---|
| Lire les scans et les images | Tesseract (français et anglais) | `winget install UB-Mannheim.TesseractOCR` (cochez « French ») | `brew install tesseract tesseract-lang` | `sudo apt install tesseract-ocr tesseract-ocr-fra` |
| Lire les fichiers `.doc` et `.rtf` | LibreOffice | `winget install TheDocumentFoundation.LibreOffice` | `brew install --cask libreoffice` | `sudo apt install libreoffice` |

## En cas de problème

- **Le port 5000 est déjà utilisé** (fréquent sur macOS à cause d'AirPlay) : lancez `PORT=5050 bash start.sh`. Sous Windows (invite de commandes) : `set PORT=5050` puis `start.bat`.
- **`python3 -m venv` échoue sous Ubuntu** : `sudo apt install python3-venv`, puis supprimez le dossier `.venv` et relancez.
- **Repartir de zéro** : arrêtez l'application et supprimez le dossier `data/`.

## Confidentialité et limites

- L'application **n'a pas de mot de passe** : elle est prévue pour un usage local. Ne l'exposez pas sur un réseau ou sur internet.
- Le dossier `data/` contient les CV et le journal d'audit, **non chiffrés**. Il est exclu de Git : ne l'ajoutez jamais au dépôt.
- Le masquage des informations personnelles et la lecture des CV sont automatiques et peuvent se tromper. La décision finale reste humaine.

## Structure du projet

```text
app.py            Serveur web et API
main.py           Mode ligne de commande et export CSV
cv_parser.py      Lecture des CV, OCR et masquage
job_parser.py     Lecture des offres et compétences
score.py          Calcul du score
templates/        Page HTML
static/           Interface (CSS et JavaScript)
start.bat         Lancement Windows
start.sh          Lancement macOS / Linux
```
