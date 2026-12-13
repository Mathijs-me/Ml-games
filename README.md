# Ml-games

Drie browserspellen waarin de AI de tegenstander is — en niet als decoratie. In elk spel leert een model in de tab zelf iets over hoe jij speelt, en gebruikt dat tegen je.

Elk spel is één zelfstandig HTML-bestand: geen build, geen dependencies, geen CDN, geen netwerkverkeer. Open het bestand en het werkt, ook offline.

| Spel | Bestand | Wat de AI doet |
|---|---|---|
| **Exploit** | [`exploit.html`](exploit.html) | Meet vijf gedragssignalen live en patcht je veiligste strategie weg |
| **De Imitator** | [`imitator.html`](imitator.html) | Leert je tikgewoontes en speelt ze terug, steeds langer |
| **De Spiegel** | [`spiegel.html`](spiegel.html) | Vecht tegen jezelf van tien seconden terug, met een voorspeller |

## Exploit

Je bent een stip in een arena, pakt orbs en ontwijkt jagers. Vijf signalen worden continu gemeten: randhangen, dezelfde baan rijden, hoekcampen, stilstand en de rechte sprint. Houdt er één 2,5 seconde aan, dan grijpt het spel in: de randen komen onder spanning, er verschijnt een jager in je draaicirkel, hoeken worden verboden terrein, je snelheidsplafond gaat omlaag.

Elke patch levert punten op. Herkent het model dezelfde truc opnieuw, dan gaat dat sneller dan de eerste keer — het went aan jouw variant. Bij game over zie je de lijst met wat het over je heeft geleerd.

De spanning: je veiligste strategie is precies wat het eerst wordt afgepakt.

## De Imitator

Je tikt eerst vijf keer vrij; dat is de trainingsset. Daarna speelt het spel je eigen tikken terug en breidt de reeks uit met een eerste-orde Markovmodel over je tikovergangen. De reeks groeit sneller naarmate je voorspelbaarder bent, en de punten per ronde vermenigvuldigen daarmee — voorspelbaar spelen is dus meer risico én meer beloning.

Onderaan staat live wat het model over je weet, in de trant van "na ↖ ga je meestal →, 78%". Bij een fout krijg je de verwachte versus de getikte pad.

## De Spiegel

Je tegenstander loopt je eigen pad van tien seconden terug na, gecombineerd met een lineaire voorspeller die je positie 0,4 seconde vooruit rekent. Je oude spoor staat zichtbaar in beeld als rode lijn, zodat je kunt zien wat hij volgt. De "spiegel-zekerheid" in de HUD meet hoe goed hij je heeft.

Zijn snelheid schaalt met jouw gemiddelde snelheid. Beter worden helpt dus niet — alleen onvoorspelbaar worden.

## Spelen

Lokaal: open het `.html`-bestand in je browser.

Online: Settings → Pages → *Deploy from branch* → `main` / root. Daarna staan ze op:

- `https://mathijs-me.github.io/Ml-games/exploit.html`
- `https://mathijs-me.github.io/Ml-games/imitator.html`
- `https://mathijs-me.github.io/Ml-games/spiegel.html`

Besturing: muis of vinger. In Exploit werkt ook WASD of de pijltjestoetsen.

## Tests

`test.js` is een Node-harness met een stub-DOM, stub-canvas en virtuele klok, waarmee de spellussen echt doorgerekend worden — inclusief de detectoren, het Markovmodel en de voorspeller.

```bash
node test.js
```

Dekt 30 asserties over de drie spellen: alle vijf detectoren vuren op het gedrag dat ze horen te herkennen, het model leert en de reeks groeit, de spiegelgeschiedenis wordt op het juiste venster bijgehouden, en de overlays worden gevuld bij game over.
