# Albero di Natale 3D

Un piccolo sito natalizio 3D realizzato con Three.js. Python prepara la cartella statica `docs/`, che GitHub Pages può pubblicare.

## Requisiti
- Python 3.9 o superiore (solo per generare il sito)
- Browser moderno con supporto WebGL
- Connessione Internet per caricare Three.js dal CDN

## Avvio in locale

Dalla cartella del progetto:

```bash
python build_site.py
python -m http.server 8000 --directory docs
```

Apri <http://localhost:8000>. È preferibile usare un server HTTP, non aprire direttamente il file HTML.

## Pubblicazione su GitHub Pages

1. Crea un nuovo repository GitHub e carica `build_site.py`, `README.md` e la cartella `web/`.
2. Esegui `python build_site.py` in locale: verrà creata la cartella `docs/`.
3. Carica anche `docs/` nel repository (commit e push).
4. Nel repository apri **Settings → Pages**.
5. In **Build and deployment**, scegli **Deploy from a branch**.
6. Seleziona il branch `main` e la cartella `/docs`, poi salva.
7. Attendi la pubblicazione: GitHub mostrerà l'indirizzo del sito nella stessa pagina.

Ogni volta che modifichi i file in `web/`, riesegui `python build_site.py` e carica gli aggiornamenti di `docs/`.

## Musica
Nel sito scegli un file audio dal controllo “La tua musica”. Il browser lo riproduce localmente: il file non viene inviato al repository. Per motivi di autoplay, avvia la riproduzione manualmente dal player.

## Personalizzazione
- Rotazione: cursore “Velocità di rotazione”.
- Luminosità e luce ambientale: cursori dedicati.
- Palline: menu dei temi colore.
- Interazione 3D: trascina per ruotare la visuale e usa la rotella per lo zoom.

## Nota
Three.js e OrbitControls vengono caricati dal CDN jsDelivr; per la visualizzazione è quindi necessaria una connessione Internet.


## Correzione compatibilità moduli
La versione aggiornata non importa più `OrbitControls`: i controlli di trascinamento e zoom sono integrati direttamente in `app.js`. In questo modo il browser non deve risolvere il modulo bare `three` richiesto da OrbitControls e non serve una import map.
Dopo aver aggiornato il progetto, esegui `python build_site.py` e pubblica anche la cartella `docs/` aggiornata.
