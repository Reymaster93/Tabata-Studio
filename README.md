# Tabata Studio

Allenamenti total body a corpo libero, senza salti, con timer guidato, dimostrazioni animate e voce italiana. La stessa interfaccia si adatta a telefono, tablet e TV.

**[Apri l'applicazione](https://tabata-studio.lavishmount.chatgpt.site/)**

## Come allenarsi

1. Scegli la difficoltà. Il catalogo comprende 120 esercizi e varianti, 40 per livello. Ciascuno degli otto menu offre cinque scelte dedicate.
2. Genera un circuito o seleziona i singoli movimenti. Il generatore segnala quante scelte ha sostituito. Apri **Mostra movimento** per vedere la figura e leggere le istruzioni.
3. Imposta separatamente segnale sonoro e voce guida, quindi usa **Prova audio** per controllare il volume.
4. Avvia la sessione. Il timer indica il tempo della fase e quello complessivo. Durante il recupero, lo sfondo blu e la figura mostrano cosa preparare per il prossimo intervallo.

| Fase | Durata |
|---|---|
| Riscaldamento | 6 minuti |
| Quattro blocchi di lavoro | 16 minuti totali |
| Defaticamento | 4 minuti |
| **Totale** | **26 minuti** |

Ogni blocco alterna due esercizi per quattro giri. Ogni intervallo comprende 20 secondi di lavoro e 10 di recupero. I comandi permettono di mettere in pausa, tornare all’esercizio precedente, saltare al successivo o passare dal riscaldamento al primo blocco. Il timer può richiedere al dispositivo di mantenere acceso lo schermo mentre la pagina è visibile.

## Avvio locale

Dalla radice del progetto, con Python 3 installato:

```sh
python -m http.server 8000 --directory dist
```

Apri **http://localhost:8000/**. Il progetto usa HTML, CSS e JavaScript direttamente nel browser. Tutti gli audio necessari alla sessione sono inclusi.

## Pubblicazione e installazione

Pubblica il contenuto di `dist/` alla radice di un sito HTTPS. I riferimenti del manifest e delle icone partono dalla radice del dominio. Per ospitare l'app sotto un sottopercorso, adegua i percorsi assoluti in `index.html` e i campi del manifest.

Su iPhone, apri il sito in Safari e scegli **Condividi → Aggiungi alla schermata Home**. Su Android usa il comando di installazione di Chrome, oppure il pulsante dell'app quando disponibile. Mantieni la pagina aperta durante la sessione. I collegamenti video aprono ricerche esterne su YouTube.

## Struttura e manutenzione

| Percorso | Contenuto |
|---|---|
| dist/index.html | Configurazione, timer, finestra di anteprima e modello SVG della figura |
| dist/style.css | Layout adattivo, colori delle fasi, focus e animazioni |
| dist/app.js | Catalogo per categoria e livello, generazione, menu, sequenza temporale, comandi e gestione dello schermo |
| dist/movements.js | Pose, sequenze di movimento e descrizioni italiane |
| dist/figure.js | Disegno e interpolazione delle pose |
| dist/timer-audio.js | Riproduzione delle tracce con voce e segnale indipendenti |
| dist/audio/ | Segnali WAV e annunci MP3 in italiano |
| dist/app.webmanifest e dist/icons/ | Configurazione della web app e icone |

Per aggiungere un esercizio, inserisci il nome nella categoria e nel livello in `app.js`, poi definisci lo stesso nome in `movements.js` con istruzioni e pose. In `audio/voice/` aggiungi le due tracce previste da `timer-audio.js`: voce sola e voce preceduta dal segnale. La guida esistente è stata sintetizzata con Piper e la voce italiana Paola. Le tracce finite vengono riprodotte dal browser.

Dopo una modifica, verifica la selezione in tutti i livelli, il passaggio lavoro–recupero, la corrispondenza tra nome, figura e voce e le quattro combinazioni delle opzioni audio. Controlla anche la navigazione con le frecce e il layout in verticale e in orizzontale.

## Musica del circuito

Attiva **Un brano casuale per blocco**. Ogni blocco di quattro minuti usa un brano diverso estratto a sorte tra gli otto disponibili. Lo stesso estratto di 30 secondi si ripete durante il blocco, con 20 secondi di lavoro e 10 di recupero a volume ridotto. Il primo brano cambia rispetto alla sessione precedente sullo stesso dispositivo. Il timer indica il titolo del brano. Il ramo `prima-della-musica-casuale` conserva la versione con selezione manuale. Il timer sincronizza gli estratti con lavoro e recupero anche dopo una pausa o un salto. Il volume scende durante la voce guida.

[Voltaic](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600056) e [Enter the Party](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100240), Cipher, Club Diver, Cut and Run, Ice Flow, Electrodoodle e How it Begins di Kevin MacLeod sono distribuiti con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Gli estratti sono stati tagliati in cicli di 30 secondi con filtro e attenuazione negli ultimi 10 secondi. Il ramo `pre-musica` conserva la versione precedente. Per annullare la modifica esegui `git revert` sul commit musicale e ripubblica `dist/`.

## Modalità TV

La modalità TV si attiva automaticamente sui browser riconosciuti come TV. Durante il timer riproduce un breve video muto su tutta l’area visibile della pagina, dietro ai comandi. Il video si ferma in pausa, a fine allenamento e quando si lascia la pagina. Sugli altri dispositivi l’app usa la richiesta standard per tenere acceso lo schermo, quando disponibile. La gestione del salvaschermo dipende dal browser e dal firmware del televisore.
