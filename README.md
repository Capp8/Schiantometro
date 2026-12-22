# Lo schiantometro: Il Simulatore di Probabilità

Hai bevuto, ti senti come il mio amico Richi al volante, ma il tuo fegato sta messo peggio di quello di Catone. Questo tool serve a ricordarti che la statistica è una scienza cattiva.

Niente prediche: solo **matematica applicata al tuo rischio di disfare l'auto**.

---

## Cos'è?
È un webtool basato sulla **Formula di Widmark** e sulla **Curva di Borkenstein**. In pratica: tu inserisci quanto hai alzato il gomito e lui ti dice, con precisione OBC, quante probabilità hai di trasformare la tua utilitaria in un origami.

---

## Cosa c'è sotto il cofano?
*   **Algoritmo noioso:** Calcola il tuo BAC (Blood Alcohol Content) tenendo conto che l'alcol richiede tempo per l'assorbimento e lo smaltimento metabolico.
*   **Esponenziale della panda distrutta:** Mentre tu ti senti più pilota, il tuo rischio di incidente sale in modo esponenziale. Il tool mostra il moltiplicatore di rischio reale rispetto a un guidatore sobrio.
*   **In tempo reale:** Il tempo scorre da solo. Riapri l'app due ore dopo e trovi il tasso aggiornato, con l'ora in cui torni sotto il limite e quella in cui sei a zero.
*   **Caso peggiore:** Accanto alla stima c'è quella prudente, per chi smaltisce lentamente.
*   **Panda contro muro:** Più bevi, più si avvicina. Oltre 2 g/l non si avvicina più.
*   **Realismo:** Mette a confronto la guida in condizioni ottimali con la tua situazione attuale. Di solito la statistica non è dalla tua parte.

---

## 🧪 Ripartizione Tecnica dei Calcoli

### 1. Calcolo Grammi di Alcol Puro ($G$)
Per ogni bevanda aggiunta alla sessione, la quantità assoluta di etanolo ingerita in grammi è calcolata come:

$$G = \text{Volume (ml)} \times \left(\frac{\text{Gradazione (\%)}}{100}\right) \times 0.8 \times \text{Quantità}$$

> [!NOTE]
> $0.8 \text{ g/ml}$ rappresenta il peso specifico (densità) dell'etanolo a temperatura corporea.

### 2. Tasso Alcolemico Teorico di Picco ($BAC_0$)
La concentrazione teorica massima di alcol nel sangue viene determinata dividendo i grammi di alcol per il peso corporeo, corretto per la percentuale di acqua nel corpo ($r$) e la dilatazione gastrica ($f$):

$$BAC_0 = \frac{G}{\text{Peso (kg)} \times r \times f}$$

*   **Parametri di Watson ($r$):** Coefficiente di distribuzione dell'acqua: **0.73** per gli uomini, **0.66** per le donne.
*   **Fattore Stomaco ($f$):** **1.0** se a stomaco vuoto; **1.2** se a stomaco pieno (rallenta l'assorbimento gastrico riducendo la concentrazione massima di picco ematico del 16.7%).

### 3. Metabolizzazione nel Tempo ($BAC(t)$)
Il fegato elimina l'alcol ad un tasso costante fisiologico standard:

$$\beta = 0.15 \text{ g/l all'ora}$$

Il tasso alcolemico effettivo calcolato all'istante di controllo è:

$$BAC(t) = \max(0, BAC_0 - (\beta \times T))$$

Il tempo di metabolizzazione progressiva ($T$, in ore) per considerare l'assorbimento graduale durante la bevuta è stimato come:

$$T = \frac{\text{Durata della bevuta (ore)}}{2} + \text{Tempo trascorso dall'ultimo drink}$$

### 4. Stima nel Caso Peggiore
Accanto alla stima base viene mostrato un valore prudente, calcolato con i coefficienti originali di Widmark ($r$ = **0.68** uomini, **0.55** donne), uno smaltimento lento ($\beta$ = **0.10 g/l** all'ora) e nessuno sconto per lo stomaco pieno. Se supera 0.5 g/l mentre la stima base no, l'app lo segnala.

---

### 📈 La Curva del Rischio di Incidenti (Borkenstein)
Il moltiplicatore del rischio relativo di provocare o essere coinvolti in un incidente stradale segue la formula esponenziale derivata dal celebre **Grand Rapids Study**:

$$\text{Rischio Relativo} = e^{2.4 \times BAC}$$

| BAC (g/l) | Stato | Moltiplicatore di Rischio | Conseguenze Tipiche |
| :--- | :--- | :--- | :--- |
| **0.0** | Sobrio | **1.0x** | Guida in condizioni ottimali. |
| **0.3** | Vai Tra | **2.0x** | Inizio di disinibizione, lieve ritardo visivo. |
| **0.5** | **Limite Legale** | **3.3x** | **Rischio triplicato**. Coordinazione ridotta, tempi di frenata allungati. |
| **0.8** | No Buono | **6.8x** | Attenzione dimezzata, forte alterazione della percezione delle distanze. |
| **1.0** | Male | **11.0x** | **Rischio moltiplicato per 11**. Difficoltà visive, tempo di reazione raddoppiato. |
| **1.5** | Molto Male | **36.6x** | **Rischio moltiplicato per 36**. Stato di ebbrezza grave, riflessi lentissimi. |
| **2.0** | Kamikaze | **121.5x** | **Rischio moltiplicato per 120**. Confusione mentale totale, visione doppia. |

---

## 📲 Installazione PWA (Progressive Web App)
Lo Schiantometro è predisposto come PWA installabile su qualsiasi smartphone:
*   **iOS (Safari):** Premi l'icona di condivisione (quadrato con freccia in alto) e seleziona **"Aggiungi alla schermata Home"**.
*   **Android (Chrome):** Premi i tre puntini verticali in alto a destra e tocca **"Installa app"** o **"Aggiungi a schermata Home"**.

---

Dopo la prima visita funziona anche **senza rete** e si aggiorna da solo quando esce una nuova versione.

---

## 💾 Esportazione & Backup
Puoi esportare la cronologia delle tue sessioni in formato **Excel (CSV italiano con separatore `;`)** per tracciare le tue abitudini nel tempo o esportare un backup strutturato **JSON** per trasferire i dati da un dispositivo all'altro.

---

## 🔒 Privacy & Sicurezza
*   Peso, sesso, drink e storico restano nel browser (`localStorage`): non vengono inviati a nessuno.
*   La posizione viene chiesta **solo quando tocchi un pulsante**. Per i taxi il calcolo avviene sul dispositivo; per gli ospedali a OpenStreetMap arriva una posizione arrotondata a circa 1 km.
*   Le statistiche (Microsoft Clarity) partono **solo dopo il consenso**, con testi e numeri oscurati.
*   Font inclusi nel sito, nessuna richiesta a Google Fonts. Una Content Security Policy limita i server contattabili.

---

## 🛠️ Sviluppo
Serve Node.js 22.18 o successivo.

```bash
npm ci          # installa le dipendenze
npm run dev     # avvia in locale su http://localhost:3000/Schiantometro/
npm run lint    # controllo dei tipi
npm test        # test del modello, dei dati e delle esportazioni
npm run build   # build di produzione in dist/
```

Ogni push su `main` esegue controlli e test e, se passano, pubblica su GitHub Pages.

---

## Disclaimer
Se ti fanno la patente o accartocci la panda della nonna non te la prendere con me... È un calcolo OBC, occhio buco di culo.

---

## Bonus

<table align="center">
  <tr>
    <td align="center" bgcolor="#f6f8fa">
      <br />
      <strong>Approfondimento: bevete responsabilmente </strong>
      <br /><br />
      <a href="https://www.youtube.com/watch?v=dkFT2_lDqXs">
        <img src="https://img.youtube.com/vi/dkFT2_lDqXs/maxresdefault.jpg" width="600" alt="Video Intervista" />
      </a>
      <br />
      <em>Clicca sull'anteprima per guardare l'intervista su YouTube</em>
      <br /><br />
    </td>
  </tr>
</table>

<img width="1352" height="748" alt="image" src="https://github.com/user-attachments/assets/2305c31a-a548-44db-8e90-1de4c71c6cad" />

---

<p align="center">
    <em>Progetto creato per chi ama il rischio.</em>
</p>
