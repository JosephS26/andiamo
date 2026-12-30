/* Course content, part 3: regions and their bosses, conversation missions,
   look-alike sounds and verb tables for the games. */
{
const A = window.A;

/* duel lines: boss line | English | right reply | English of the right reply | wrong | wrong */
const duel = t => t.trim().split('\n').map(l => { const [it, en, ok, okEn, a, b] = l.split('|').map(x => x.trim()); return { it, en, ok, okEn, no: [a, b] }; });

A.regions = [
  { name: 'Sicilia', en: 'Sicily', level: 'A1', boss: 'Peppe Nappa', who: 'The sleepy servant of Sicilian theater. Always hungry, never awake.',
    hit: ['Ahi! Ho sonno...', 'Ow! I\'m sleepy...'], miss: ['Ah ah! Che bello!', 'Ha ha! Lovely!'], end: ['Va bene, vai! Io dormo.', 'Fine, go! I\'m going to sleep.'],
    duel: duel(`
Ciao! Chi sei?|Hi! Who are you?|Piacere! E tu, come ti chiami?|Nice to meet you! And what's your name?|Sono le tre, grazie.|Arrivederci, buonanotte.
Mi chiamo Peppe Nappa. Come stai?|My name is Peppe Nappa. How are you?|Bene, grazie. E tu?|Fine, thanks. And you?|Di Palermo.|Prego.
Ho sonno... e ho fame!|I'm sleepy... and I'm hungry!|Un caffè e un cornetto?|A coffee and a croissant?|Una sedia e una chiave?|Un libro e un gatto?
Quanti anni hai?|How old are you?|Ho trent'anni.|I'm thirty.|Sono trenta.|Ho tre cani.
La Sicilia è bella, vero?|Sicily is beautiful, isn't it?|Sì, è bellissima!|Yes, it's gorgeous!|Sì, sono bassi.|No, ho sete.
L'italiano è difficile?|Is Italian hard?|No, è facile!|No, it's easy!|No, è un tavolo!|Sì, ho fretta.`) },
  { name: 'Campania', en: 'Naples and the coast', level: 'A1', boss: 'Pulcinella', who: 'Naples\' most famous mask. Loves macaroni, hates work.',
    hit: ['Mamma mia, che dolore!', 'Goodness, that hurts!'], miss: ['Ah ah! Ho vinto io!', 'Ha ha! I win!'], end: ['Bravo! Ora mangiamo la pizza.', 'Well done! Now let\'s eat pizza.'],
    duel: duel(`
Buonasera! Cosa prendi?|Good evening! What are you having?|Vorrei una pizza, per favore.|I'd like a pizza, please.|Abito a Napoli.|Sempre dritto, poi a destra.
Con la cipolla o senza?|With onion or without?|Senza cipolla, grazie.|Without onion, thanks.|Senza biglietto, grazie.|Con il treno, grazie.
E da bere?|And to drink?|Un'acqua, per favore.|A water, please.|Una sedia, per favore.|Un pane, alle otto.
Dove abiti?|Where do you live?|Abito vicino alla stazione.|I live near the station.|Abiti domani mattina.|Abita alle nove.
A che ora mangi la sera?|What time do you eat in the evening?|Di solito alle otto.|Usually at eight.|Di solito in piazza.|Mai a sinistra.
Quanto costa la mia pizza?|How much does my pizza cost?|Non lo so. Dov'è il cameriere?|I don't know. Where's the waiter?|È chiusa il lunedì.|C'è due pizze.`) },
  { name: 'Lazio', en: 'Rome and around', level: 'A2', boss: 'Rugantino', who: 'The Roman braggart. Big words, quick to run away.',
    hit: ['Ahò! Piano!', 'Hey! Easy!'], miss: ['Lo sapevo, sono il migliore!', 'I knew it, I\'m the best!'], end: ['Va bene, amico. Puoi passare.', 'All right, friend. You can pass.'],
    duel: duel(`
Ahò! Sai chi sono io?|Hey! Do you know who I am?|No, non ti conosco.|No, I don't know you.|No, non ti piace.|Sì, sono due.
Dove vuoi andare?|Where do you want to go?|Voglio andare in Toscana.|I want to go to Tuscany.|Vuole andare a Toscana.|Voglio vado in Toscana.
Ti piace il mio vestito?|Do you like my outfit?|Sì, mi piace molto!|Yes, I like it a lot!|Sì, mi piacciono molto!|Sì, ti piaccio in ritardo.
Quanto costa, secondo te?|How much do you think it costs?|Costa troppo!|It costs too much!|Costano troppi!|È in ritardo.
Viaggi in treno o in macchina?|Do you travel by train or by car?|In treno, è più bello.|By train, it's nicer.|Al treno, è più bello.|A macchina, è rosso.
Posso venire con te?|Can I come with you?|Certo, andiamo insieme!|Of course, let's go together!|Certo, siete una valigia.|No, devo cento.`) },
  { name: 'Toscana', en: 'Tuscany', level: 'A2', boss: 'Stenterello', who: 'Thin, broke and never short of an answer. The mask of Florence.',
    hit: ['Oh, che botta!', 'Oh, what a blow!'], miss: ['Hai sbagliato, eh?', 'Got it wrong, eh?'], end: ['Hai vinto. Mi hai convinto!', 'You\'ve won. You\'ve convinced me!'],
    duel: duel(`
Cosa hai fatto stamattina?|What did you do this morning?|Ho fatto colazione al bar.|I had breakfast at the café.|Ho faciuto colazione al bar.|Farò colazione ieri.
E ieri sera cosa hai mangiato?|And what did you eat last night?|Ho mangiato la bistecca.|I ate the steak.|Sono mangiato la bistecca.|Ho mangiare la bistecca.
Dov'è il mio ombrello? Non lo trovo!|Where's my umbrella? I can't find it!|L'ho visto sul letto.|I saw it on the bed.|L'ho vista sul letto.|Le ho viste sul letto.
Che tempo fa?|What's the weather like?|Fa freddo e piove.|It's cold and raining.|È freddo tempo.|Sta a piovere freddo.
Cosa stai facendo adesso?|What are you doing now?|Sto parlando con te!|I'm talking to you!|Sono parlando con te!|Sto parlare con te!
Ti diverti in Toscana?|Are you having fun in Tuscany?|Sì, mi diverto un sacco!|Yes, I'm having loads of fun!|Sì, si diverte un sacco!|Sì, ti diverto un sacco!`) },
  { name: 'Emilia-Romagna', en: 'Bologna and the Adriatic', level: 'B1', boss: 'Dottor Balanzone', who: 'The know-it-all doctor from Bologna. Talks for hours, says nothing.',
    hit: ['Impossibile! Io so tutto!', 'Impossible! I know everything!'], miss: ['Lo dicevo io!', 'Just as I said!'], end: ['Ti do la laurea, passa!', 'I award you a degree, go on!'],
    duel: duel(`
Io so tutto! Mi fai una domanda?|I know everything! Will you ask me a question?|Certo, ti faccio una domanda.|Sure, I'll ask you a question.|Certo, lo faccio una domanda.|Certo, mi fai una risposta.
Cosa facevi a dieci anni?|What did you use to do when you were ten?|Giocavo e leggevo tanto.|I used to play and read a lot.|Giocherò e leggerò tanto.|Ho giocato domani.
Chi è più intelligente, io o Dante?|Who's smarter, me or Dante?|Dante è più intelligente di te.|Dante is smarter than you.|Dante è più intelligente che te.|Dante è migliore intelligente.
Cosa farai l'anno prossimo?|What will you do next year?|Parlerò italiano benissimo!|I'll speak Italian really well!|Parlavo italiano benissimo!|Parleranno italiano ieri!
Perché non mi hai telefonato?|Why didn't you call me?|Non avevo il tuo numero.|I didn't have your number.|Non avrò il tuo numero ieri.|Non lo ho telefonato.
Cosa mi consigli di mangiare?|What do you recommend I eat?|Ti consiglio le lasagne.|I recommend the lasagne.|Lo consiglio le lasagne.|Te consigli le lasagne.`) },
  { name: 'Liguria', en: 'The Riviera', level: 'B1', boss: 'Capitan Spaventa', who: 'Captain Scare. Has fought a thousand battles, all of them in his head.',
    hit: ['La mia spada! Aiuto!', 'My sword! Help!'], miss: ['Nessuno mi batte!', 'Nobody beats me!'], end: ['Mi arrendo! Prendi la mia barca.', 'I surrender! Take my boat.'],
    duel: duel(`
Fermati! Chi ti ha mandato?|Stop! Who sent you?|Nessuno, sono qui in vacanza.|Nobody, I'm here on vacation.|Qualcuno, è vietato.|Nessuno, sarei una vacanza.
Ho mal di testa. Cosa mi consigli?|I have a headache. What do you suggest?|Dovresti riposarti.|You should rest.|Dovresti riposarsi.|Dovrei mal di gola.
Ho battuto molti nemici. Indovina quanti!|I've beaten many enemies. Guess how many!|Ne hai battuti cento!|You've beaten a hundred of them!|Ci hai battuti cento!|Lo hai battuti cento!
Da quanto tempo studi italiano?|How long have you been studying Italian?|Lo studio da qualche mese.|I've been studying it for a few months.|L'ho studiato da domani.|Lo studierò per ieri.
Dimmi, come arrivo al porto?|Tell me, how do I get to the harbor?|Va' dritto e poi gira a destra.|Go straight on, then turn right.|Andare dritto e giri destra.|Vai dritto e poi girare destro.
Ecco la spada con cui combatto!|Here is the sword I fight with!|Che paura! Posso vederla?|How scary! Can I see it?|Che paura! Posso vederlo?|Che paura! Posso vederli?`) },
  { name: 'Veneto', en: 'Venice and around', level: 'B2', boss: 'Pantalone', who: 'The richest, stingiest merchant in Venice. Counts every coin twice.',
    hit: ['I miei soldi! No!', 'My money! No!'], miss: ['Mi deve cento ducati!', 'You owe me a hundred ducats!'], end: ['Basta! Passi pure, ma non tocchi niente.', 'Enough! Go through, but touch nothing.'],
    duel: duel(`
Lei pensa che io sia avaro?|Do you think I'm stingy?|No, penso che Lei sia prudente.|No, I think you're careful.|No, penso che Lei sei prudente.|No, penso di Lei essere prudente.
Se avesse molti soldi, cosa comprerebbe?|If you had lots of money, what would you buy?|Comprerei un palazzo sul canale.|I'd buy a palace on the canal.|Comprassi un palazzo sul canale.|Ho comprato un palazzo domani.
Voglio che Lei mi paghi subito!|I want you to pay me right now!|Le mando i soldi domani.|I'll send you the money tomorrow.|La mando i soldi domani.|Ti mandano i soldi ieri.
Aveva mai visto una città così bella?|Had you ever seen such a beautiful city?|No, non avevo mai visto niente di simile.|No, I had never seen anything like it.|No, non ero mai visto niente di simile.|No, non avrò mai visto niente ieri.
Ha paura che l'acqua salga?|Are you afraid the water will rise?|Sì, spero che non piova.|Yes, I hope it doesn't rain.|Sì, spero che non piovere.|Sì, spero di non piova.
Vorrei che i soldi crescessero sugli alberi!|I wish money grew on trees!|Magari fosse vero!|If only it were true!|Magari sarà vera!|Magari è stato vero domani!`) },
  { name: 'Lombardia e Alpi', en: 'Milan and the Alps', level: 'C1', boss: 'Meneghino', who: 'The honest servant of Milan. Sharp tongue, good heart, last guard before the summit.',
    hit: ['Accidenti, che forza!', 'Wow, what strength!'], miss: ['Eh no, non ci siamo!', 'Oh no, not quite!'], end: ['Ce l\'hai fatta! La cima è tua.', 'You made it! The summit is yours.'],
    duel: duel(`
Si dice che tu parli bene italiano.|They say you speak Italian well.|Diciamo che me la cavo!|Let's say I get by!|Diciamo che me ne cavo!|Diciamo che ce l'ho con te!
Mi presti la tua bicicletta?|Will you lend me your bicycle?|No, non te la presto!|No, I won't lend it to you!|No, non ti la presto!|No, non te lo presto!
Se non mi avessi incontrato, cosa avresti fatto?|If you hadn't met me, what would you have done?|Avrei già finito il viaggio.|I'd have finished the journey already.|Avessi già finito il viaggio.|Ho già finirei il viaggio.
Hai provato il panettone? Si dice che sia nato qui.|Have you tried panettone? They say it was born here.|Sì, l'ho mangiato tutto!|Yes, I ate all of it!|Sì, l'ho mangiata tutto!|Sì, ne ho mangiato lo!
Allora, ce la farai?|So, will you make it?|Certo che ce la farò!|Of course I'll make it!|Certo che ci la farò!|Certo che me la farà!
In bocca al lupo!|Good luck!|Crepi!|Thanks! (the set reply)|Prego!|Buon appetito!`) }
];

/* conversation missions for Claude to play. r = region you should have reached */
A.missions = [
  { id: 'bar', r: 0, title: 'Breakfast at the bar', who: 'Nino', role: 'a cheerful barista in Palermo', open: ['Buongiorno! Cosa prendi?', 'Good morning! What are you having?'],
    goals: ['Greet Nino', 'Order something to drink and eat', 'Say thank you and goodbye'] },
  { id: 'amico', r: 0, title: 'A new friend', who: 'Chiara', role: 'a friendly student sitting next to the learner on a bench in Catania', open: ['Ciao! Sei qui in vacanza?', 'Hi! Are you here on vacation?'],
    goals: ['Say your name', 'Say where you are from', 'Ask Chiara a question'] },
  { id: 'pizzeria', r: 1, title: 'Dinner in Naples', who: 'Ciro', role: 'a proud Neapolitan waiter', open: ['Buonasera! Quante persone siete?', 'Good evening! How many of you are there?'],
    goals: ['Ask for a table', 'Order a pizza the way you like it', 'Ask for the bill'] },
  { id: 'strada', r: 1, title: 'Lost in Pompei', who: 'Signora Rosa', role: 'an older local woman who enjoys giving directions', open: ['Buongiorno, hai bisogno di aiuto?', 'Good morning, do you need help?'],
    goals: ['Say what you are looking for', 'Ask if it is far', 'Repeat the directions back'] },
  { id: 'stazione', r: 2, title: 'Rome, Termini station', who: 'Paolo', role: 'a slightly rushed ticket clerk at Termini station', open: ['Buongiorno, mi dica.', 'Good morning, how can I help?'],
    goals: ['Buy a ticket to Florence', 'Ask what time it leaves', 'Ask which platform'] },
  { id: 'negozio', r: 2, title: 'The perfect jacket', who: 'Giulia', role: 'a stylish shop assistant in Via Condotti', open: ['Salve! Posso aiutarla?', 'Hello! Can I help you?'],
    goals: ['Describe what you want', 'Ask for another size or color', 'Ask the price and decide'] },
  { id: 'weekend', r: 3, title: 'So, how was it?', who: 'Matteo', role: 'a curious friend in Florence who asks follow-up questions', open: ['Ehi! Cosa hai fatto nel weekend?', 'Hey! What did you do over the weekend?'],
    goals: ['Say where you went', 'Say two things you did', 'Ask Matteo about his weekend'] },
  { id: 'nonna', r: 4, title: 'When I was little', who: 'Nonna Ines', role: 'a warm grandmother in Modena making tortellini, who loves old stories', open: ['Vieni, siediti! Raccontami: com\'era la tua infanzia?', 'Come, sit down! Tell me: what was your childhood like?'],
    goals: ['Describe yourself as a child', 'Say what you used to do', 'Ask about her childhood'] },
  { id: 'medico', r: 5, title: 'At the doctor', who: 'Dottor Parodi', role: 'a calm doctor in Genoa who uses the polite Lei', open: ['Buongiorno, si accomodi. Che cosa si sente?', 'Good morning, have a seat. What seems to be the matter?'],
    goals: ['Say what hurts', 'Say how long it has hurt', 'Ask what you should do'] },
  { id: 'colloquio', r: 6, title: 'The job interview', who: 'Dottoressa Zanon', role: 'a professional HR manager in Padua who uses the polite Lei', open: ['Buongiorno, grazie per essere qui. Mi parli di Lei.', 'Good morning, thank you for being here. Tell me about yourself.'],
    goals: ['Describe your experience', 'Say why you want the job', 'Ask a good question'] },
  { id: 'dibattito', r: 7, title: 'City or mountains?', who: 'Lorenzo', role: 'a witty Milanese friend who loves the city and argues for fun', open: ['Dai, ammettilo: si vive meglio in città!', 'Come on, admit it: life is better in the city!'],
    goals: ['Give your opinion with "penso che"', 'Answer one of his arguments', 'Imagine: "Se vivessi..."'] },
  { id: 'libero', r: 0, title: 'Talk about anything', who: 'Briciola', role: 'a witty scooter-riding cat, the learner\'s travel companion', open: ['Miao! Di cosa parliamo oggi?', 'Meow! What shall we talk about today?'],
    goals: ['Say three sentences', 'Use a word you learned this week', 'Ask Briciola a question'] }
];

/* pairs that English ears mix up: word, meaning, look-alike, meaning */
A.pairs = `
sete|thirst|sette|seven
casa|house|cassa|checkout
nono|ninth|nonno|grandfather
capello|a hair|cappello|hat
pala|shovel|palla|ball
caro|dear, expensive|carro|cart
sono|I am|sonno|sleep
copia|copy|coppia|couple
fato|fate|fatto|done
note|notes|notte|night
polo|polo shirt|pollo|chicken
tuta|tracksuit|tutta|all of it
camino|fireplace|cammino|path
ala|wing|alla|to the
pena|sorrow|penna|pen
seta|silk|setta|sect
moto|motorbike|motto|motto
rosa|pink|rossa|red
eco|echo|ecco|here it is
cane|dog|canne|reeds
dita|fingers|ditta|firm
sera|evening|serra|greenhouse
mese|month|messe|church masses
tori|bulls|torri|towers
bruto|brute|brutto|ugly
papa|pope|papà|dad
pero|pear tree|però|but
meta|destination|metà|half
parlo|I speak|parlò|he spoke
saremo|we will be|saremmo|we would be`.trim().split('\n').map(l => l.split('|'));

/* verb, meaning, present, past word, future stem, first stop where it is taught */
A.verbs = `
essere|be|sono sei è siamo siete sono|stato|sar|2
avere|have|ho hai ha abbiamo avete hanno|avuto|avr|4
parlare|speak|parlo parli parla parliamo parlate parlano|parlato|parler|6
mangiare|eat|mangio mangi mangia mangiamo mangiate mangiano|mangiato|manger|6
lavorare|work|lavoro lavori lavora lavoriamo lavorate lavorano|lavorato|lavorer|6
abitare|live|abito abiti abita abitiamo abitate abitano|abitato|abiter|6
comprare|buy|compro compri compra compriamo comprate comprano|comprato|comprer|6
cercare|look for|cerco cerchi cerca cerchiamo cercate cercano|cercato|cercher|6
pagare|pay|pago paghi paga paghiamo pagate pagano|pagato|pagher|6
leggere|read|leggo leggi legge leggiamo leggete leggono|letto|legger|7
prendere|take|prendo prendi prende prendiamo prendete prendono|preso|prender|7
vedere|see|vedo vedi vede vediamo vedete vedono|visto|vedr|7
scrivere|write|scrivo scrivi scrive scriviamo scrivete scrivono|scritto|scriver|7
dormire|sleep|dormo dormi dorme dormiamo dormite dormono|dormito|dormir|7
partire|leave|parto parti parte partiamo partite partono|partito|partir|7
capire|understand|capisco capisci capisce capiamo capite capiscono|capito|capir|7
finire|finish|finisco finisci finisce finiamo finite finiscono|finito|finir|7
potere|can|posso puoi può possiamo potete possono|potuto|potr|10
volere|want|voglio vuoi vuole vogliamo volete vogliono|voluto|vorr|10
dovere|must|devo devi deve dobbiamo dovete devono|dovuto|dovr|10
sapere|know|so sai sa sappiamo sapete sanno|saputo|sapr|10
andare|go|vado vai va andiamo andate vanno|andato|andr|11
venire|come|vengo vieni viene veniamo venite vengono|venuto|verr|11
fare|do|faccio fai fa facciamo fate fanno|fatto|far|11
uscire|go out|esco esci esce usciamo uscite escono|uscito|uscir|11
stare|stay|sto stai sta stiamo state stanno|stato|star|19
dire|say|dico dici dice diciamo dite dicono|detto|dir|16
bere|drink|bevo bevi beve beviamo bevete bevono|bevuto|berr|16
dare|give|do dai dà diamo date danno|dato|dar|20
rimanere|remain|rimango rimani rimane rimaniamo rimanete rimangono|rimasto|rimarr|23
scegliere|choose|scelgo scegli sceglie scegliamo scegliete scelgono|scelto|sceglier|26`.trim().split('\n').map(l => {
  const [inf, en, pres, pp, fut, at] = l.split('|'); return { inf, en, pres: pres.split(' '), pp, fut, at: +at };
});
const oddImp = { essere: 'ero eri era eravamo eravate erano', fare: 'face', dire: 'dice', bere: 'beve' };
/* six forms of a verb. tense: 0 present, 1 imperfect, 2 future, 3 conditional */
A.conj = (v, tense) => {
  if (tense === 0) return v.pres;
  if (tense === 1) {
    if (v.inf === 'essere') return oddImp.essere.split(' ');
    const s = oddImp[v.inf] || v.inf.slice(0, -2);
    return ['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map(e => s + e);
  }
  return (tense === 2 ? ['ò', 'ai', 'à', 'emo', 'ete', 'anno'] : ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero']).map(e => v.fut + e);
};

/* numbers in words, 0 to 999 */
const ones = 'zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'.split(' ');
const tens = '  venti trenta quaranta cinquanta sessanta settanta ottanta novanta'.split(' ');
A.num = n => {
  if (n < 20) return ones[n];
  if (n < 100) {
    const t = tens[Math.floor(n / 10)], u = n % 10;
    if (!u) return t;
    return (u === 1 || u === 8 ? t.slice(0, -1) : t) + (u === 3 ? 'tré' : ones[u]);
  }
  const h = Math.floor(n / 100), r = n % 100, c = (h > 1 ? ones[h] : '') + 'cento';
  return r ? (r >= 80 && r < 90 ? c.slice(0, -1) : c) + A.num(r) : c;
};
}
