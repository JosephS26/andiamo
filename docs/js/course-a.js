/* Course content, part 1: Sicily, Campania, Rome, Tuscany (A1 to A2).
   stop(city, title, goal, game, rule, words, sentences)
   rule lines:  "# " starts a card     "- it = en" is an example you can hear
                "| a | b" is a table row
                "? Io [right/wrong/wrong] ... = English" is a gap drill (first option is right)
                "! Question [right/wrong/wrong]" is a plain question, "!e" the same with English answers
   words lines: Italian | English | picture (optional)
   sentences:   Italian = English */
{
const A = window.A = { stops: [] };
const lines = t => t.trim().split('\n').map(x => x.trim()).filter(Boolean);
const drill = (l, card) => {
  const quiz = l[0] === '!', eng = l.startsWith('!e');
  let body = l.replace(/^(\?|!e|!)\s*/, ''), en = '';
  if (!quiz) { const i = body.lastIndexOf(' = '); en = body.slice(i + 3); body = body.slice(0, i); }
  const m = body.match(/^(.*?)\[(.+?)\](.*)$/), o = m[2].split('/').map(x => x.trim());
  return { quiz, eng, pre: m[1], post: m[3], o, en, card };
};
A.add = (city, title, goal, game, rule, words, sents) => {
  const cards = [], drills = [];
  for (const l of lines(rule)) {
    if (l[0] === '#') cards.push({ h: l.slice(2), b: [] });
    else if (l[0] === '?' || l[0] === '!') drills.push(drill(l, cards.length - 1));
    else cards[cards.length - 1].b.push(l);
  }
  A.stops.push({
    n: A.stops.length, city, title, goal, game, cards, drills,
    words: lines(words).map(l => { const [it, en, pic] = l.split('|').map(x => x.trim()); return { it, en, pic }; }),
    sents: lines(sents).map(l => { const i = l.lastIndexOf(' = '); return { it: l.slice(0, i), en: l.slice(i + 3) }; })
  });
};

/* ------------------------------ SICILY ------------------------------ */
A.add('Palermo', 'Words you already know', 'Read Italian aloud and borrow hundreds of words from English', 'memory', `
# Say what you see
Italian is spelled the way it sounds. Learn these pairs and you can read almost anything out loud.
| **ce, ci** | ch in cheese | ciao
| **ca, co, cu, ch** | k in kite | chiave
| **ge, gi** | j in jam | gelato
| **gli** | lli in million | famiglia
| **gn** | ny in canyon | gnocchi
| **sce, sci** | sh in shop | pesce
! Which word starts like "cheese"? [ciao/chiave/casa]
! Which word starts with a hard k? [chiave/cinema/cena]
! Which word has the "ny" of canyon? [gnocchi/gelato/famiglia]
# Turn English into Italian
Thousands of words cross over with a new ending. Swap the ending and you have the Italian word.
| **-tion** | -zione | nation, nazione
| **-ty** | -tà | city, città
| **-ble** | -bile | possible, possibile
| **-ous** | -oso | famous, famoso
! "Station" becomes [la stazione/la stationa/lo statio]
! "Possibility" becomes [la possibilità/la possibilty/il possibile]
! "Terrible" becomes [terribile/terribiloso/terriblo]
# One tiny word: è
**è** means "is", "it is", "he is" and "she is". Put **non** in front to say it isn't.
- È importante. = It's important.
- Non è facile. = It isn't easy.
? [È/Non/E] possibile. = It's possible.
? [Non è/È non/No è] un problema. = It isn't a problem.
? La musica [è/e/non] perfetta. = The music is perfect.
`, `
la musica|music|🎵
la stazione|station|🚉
la città|city|🏙️
il ristorante|restaurant|🍽️
la famiglia|family|👨‍👩‍👧
l'università|university|🎓
il telefono|phone|📱
importante|important
possibile|possible
famoso|famous
la lezione|lesson
il problema|problem
l'idea|idea|💡
la conversazione|conversation
la differenza|difference
interessante|interesting
perfetto|perfect
difficile|difficult
facile|easy
l'informazione|piece of information
`, `
È possibile. = It's possible.
È importante. = It's important.
Non è facile. = It isn't easy.
Non è un problema. = It isn't a problem.
È un'idea interessante. = It's an interesting idea.
La musica è perfetta. = The music is perfect.
Il ristorante è famoso. = The restaurant is famous.
La lezione è interessante. = The lesson is interesting.
È una città famosa. = It's a famous city.
La conversazione è importante. = Conversation is important.
L'università è difficile. = University is difficult.
Il telefono è un problema. = The phone is a problem.
`);

A.add('Cefalù', 'First hellos', 'Greet people, say your name and be polite', 'rain', `
# Ciao or buongiorno?
**Ciao** is for friends, family and children. **Buongiorno** is for shops, strangers and older people. From late afternoon, say **buonasera**.
- Ciao, come stai? = Hi, how are you? (to a friend)
- Buongiorno, come sta? = Hello, how are you? (polite)
! You walk into a shop in the morning. You say: [buongiorno/ciao/buonanotte]
! You are going to bed. You say: [buonanotte/buonasera/prego]
# My name is
Italians say "I call myself": **mi chiamo**.
- Mi chiamo Anna. = My name is Anna.
- Come ti chiami? = What's your name?
- Sono di Londra. = I'm from London.
? [Mi/Ti/Si] chiamo Luca. = My name is Luca.
? Come ti [chiami/chiamo/chiama]? = What's your name?
? [Sono/Sei/È] di Roma. = I'm from Rome.
# How are you?
Feeling well uses its own verb: **sto, stai, sta**.
- Sto bene, grazie. = I'm well, thank you.
? [Sto/Sono/Sta] bene, grazie. = I'm well, thank you.
? Come [stai/sei/sto]? = How are you?
? E [tu/io/ti]? = And you?
`, `
ciao|hi, bye (to a friend)|👋
buongiorno|good morning, hello
buonasera|good evening
grazie|thank you
prego|you're welcome
per favore|please
sì|yes
scusa|sorry, excuse me (to a friend)
mi chiamo|my name is
bene|well, fine
arrivederci|goodbye
a presto|see you soon
buonanotte|goodnight|🌙
piacere|nice to meet you|🤝
come stai?|how are you? (to a friend)
e tu?|and you?
così così|so-so
mi dispiace|I'm sorry
non capisco|I don't understand
di dove sei?|where are you from?
`, `
Ciao, come stai? = Hi, how are you?
Sto bene, grazie. E tu? = I'm well, thanks. And you?
Mi chiamo Marco. = My name is Marco.
Come ti chiami? = What's your name?
Piacere, sono Anna. = Nice to meet you, I'm Anna.
Di dove sei? = Where are you from?
Sono di Londra. = I'm from London.
Buongiorno, un caffè, per favore. = Good morning, a coffee, please.
Scusa, non capisco. = Sorry, I don't understand.
Grazie mille! = Thanks a lot!
Arrivederci, a presto! = Goodbye, see you soon!
Parlo un po' di italiano. = I speak a little Italian.
`);

A.add('Taormina', 'I am, you are', 'Say who people are and what they are like', 'train', `
# Essere, to be
The ending already says who, so Italians usually leave out io, tu and the rest.
| io **sono** | I am
| tu **sei** | you are
| lui, lei **è** | he, she is
| noi **siamo** | we are
| voi **siete** | you all are
| loro **sono** | they are
? Io [sono/sei/è] italiano. = I'm Italian.
? Tu [sei/è/sono] gentile. = You are kind.
? Noi [siamo/siete/sono] pronti. = We are ready.
? Loro [sono/siamo/è] americani. = They are American.
? Voi [siete/siamo/sei] stanchi? = Are you all tired?
# Words match people
Describing words change their last letter to match: **-o** for a man, **-a** for a woman, **-i** for a group, **-e** for a group of women.
- Marco è alto. = Marco is tall.
- Anna è alta. = Anna is tall.
- Marco e Anna sono alti. = Marco and Anna are tall.
- Anna e Sara sono alte. = Anna and Sara are tall.
? Anna è [simpatica/simpatico/simpatici]. = Anna is nice.
? Luca e Paolo sono [stanchi/stanco/stanche]. = Luca and Paolo are tired.
? Le ragazze sono [alte/alta/alti]. = The girls are tall.
? La casa è [piccola/piccolo/piccole]. = The house is small.
`, `
io|I
tu|you (one friend)
lui|he
lei|she
noi|we
voi|you (all of you)
loro|they
stanco|tired
felice|happy|😊
pronto|ready
alto|tall
basso|short (in height)
bello|beautiful, handsome
simpatico|nice, likeable
gentile|kind
giovane|young
vecchio|old
grande|big
piccolo|small
nuovo|new
`, `
Sono stanco, ma felice. = I'm tired but happy.
Sei pronto? = Are you ready?
Lei è molto simpatica. = She is very nice.
Lui è alto e gentile. = He is tall and kind.
Siamo pronti! = We're ready!
Siete stanchi? = Are you all tired?
Loro sono giovani. = They are young.
La casa è piccola ma bella. = The house is small but beautiful.
Non sono vecchio! = I'm not old!
Il telefono è nuovo. = The phone is new.
Anna e Marco sono simpatici. = Anna and Marco are nice.
La città è grande e famosa. = The city is big and famous.
`);

A.add('Catania', 'The and a', 'Name things around you, one or many', 'dash', `
# Every noun is il or la
Nouns ending in **-o** are nearly always masculine (il), and **-a** feminine (la). Words in **-e** can be either, so learn them with their il or la.
- il libro = the book
- la casa = the house
- il cane = the dog
- la chiave = the key
? [il/la/lo] libro = the book
? [la/il/lo] casa = the house
? [il/la/l'] cane = the dog
# Lo and l'
**Lo** goes before masculine words starting with s + consonant, z, gn or ps. **L'** goes before any vowel.
- lo zucchero = the sugar
- lo studente = the student
- l'acqua = the water
? [lo/il/la] zucchero = the sugar
? [l'/la/il] acqua = the water
? [lo/il/l'] studente = the student
# A and an
**un** for masculine, **una** for feminine. Where you would say lo, use **uno**. Before a feminine vowel, use **un'**.
- un caffè = a coffee
- una birra = a beer
- uno studente = a student
- un'amica = a friend (female)
? [un/una/uno] caffè = a coffee
? [una/un/uno] birra = a beer
# More than one
Endings change: **-o** and **-e** become **-i**, and **-a** becomes **-e**. The little word changes too.
| il → **i** | i libri
| lo, l' → **gli** | gli amici
| la, l' → **le** | le case
? [i/gli/le] libri = the books
? [gli/i/le] amici = the friends
? [le/i/la] case = the houses
`, `
il caffè|coffee|☕
l'acqua|water|💧
il pane|bread|🍞
il latte|milk|🥛
lo zucchero|sugar
la birra|beer|🍺
il vino|wine|🍷
il gelato|ice cream|🍨
il cornetto|croissant|🥐
la mela|apple|🍎
il libro|book|📖
la casa|house, home|🏠
il cane|dog|🐕
il gatto|cat|🐈
l'amico|friend (male)
l'amica|friend (female)
lo studente|student
la chiave|key|🔑
il tavolo|table
la sedia|chair|🪑
`, `
Un caffè e un cornetto, per favore. = A coffee and a croissant, please.
L'acqua è fredda. = The water is cold.
Il pane è buono. = The bread is good.
Il gatto è piccolo. = The cat is small.
Il cane è un amico. = The dog is a friend.
I libri sono nuovi. = The books are new.
Le case sono belle. = The houses are beautiful.
Gli studenti sono stanchi. = The students are tired.
Lo zucchero è sul tavolo. = The sugar is on the table.
La chiave è qui. = The key is here.
Sofia è un'amica di Anna. = Sofia is a friend of Anna's.
Una birra e un gelato, grazie. = A beer and an ice cream, thanks.
`);

A.add('Siracusa', 'I have', 'Count, give your age and say you are hungry', 'radio', `
# Avere, to have
The h is silent, so **ho** sounds like "oh".
| io **ho** | I have
| tu **hai** | you have
| lui, lei **ha** | he, she has
| noi **abbiamo** | we have
| voi **avete** | you all have
| loro **hanno** | they have
? Io [ho/hai/ha] un cane. = I have a dog.
? Tu [hai/ha/ho] un'idea. = You have an idea.
? Noi [abbiamo/avete/hanno] una casa. = We have a house.
? Loro [hanno/ha/abbiamo] due gatti. = They have two cats.
# You don't "be" hungry, you have hunger
Italian uses avere for age, hunger, thirst, heat, cold, fear and being right.
- Ho fame. = I'm hungry.
- Ho trent'anni. = I'm thirty.
- Hai ragione. = You're right.
? [Ho/Sono/Sto] fame. = I'm hungry.
? Quanti anni [hai/sei/stai]? = How old are you?
? Maria [ha/è/sta] ragione. = Maria is right.
# Counting past ten
Eleven to nineteen: undici, dodici, tredici, quattordici, quindici, sedici, diciassette, diciotto, diciannove. Then **venti** and just add on: ventuno, ventidue, ventitré.
! 14 is [quattordici/quaranta/quattro]
! 22 is [ventidue/dodici/due venti]
! 17 is [diciassette/settanta/sedici]
`, `
uno|one|1️⃣
due|two|2️⃣
tre|three|3️⃣
quattro|four|4️⃣
cinque|five|5️⃣
sei|six|6️⃣
sette|seven|7️⃣
otto|eight|8️⃣
nove|nine|9️⃣
dieci|ten|🔟
ho fame|I'm hungry
ho sete|I'm thirsty
ho sonno|I'm sleepy
ho freddo|I'm cold|🥶
ho caldo|I'm hot|🥵
ho ragione|I'm right
ho paura|I'm afraid|😨
ho fretta|I'm in a hurry
l'anno|year
venti|twenty
`, `
Ho fame! = I'm hungry!
Hai sete? = Are you thirsty?
Ho due gatti e un cane. = I have two cats and a dog.
Quanti anni hai? = How old are you?
Ho trent'anni. = I'm thirty.
Abbiamo fretta. = We're in a hurry.
Hai ragione. = You're right.
Non ho paura. = I'm not afraid.
Lei ha una casa a Siracusa. = She has a house in Siracusa.
Avete un tavolo per quattro? = Do you have a table for four?
I bambini hanno sonno. = The children are sleepy.
Non ho tempo. = I don't have time.
`);

/* ------------------------------ CAMPANIA ------------------------------ */
A.add('Napoli', 'At the table', 'Order food and drink, then pay', 'pizza', `
# The magic word: vorrei
**Vorrei** means "I would like". It is the most useful polite word in any bar or restaurant. **Prendo**, "I'll have", works too.
- Vorrei una pizza margherita. = I'd like a margherita pizza.
- Per me un caffè. = A coffee for me.
- Prendo la pasta. = I'll have the pasta.
? [Vorrei/Vorrebbe/Vuoi] un caffè, per favore. = I'd like a coffee, please.
? [Prendo/Prende/Prendi] la pasta. = I'll have the pasta.
? [Per/Con/Di] me un'insalata. = A salad for me.
# With and without
**con** is with, **senza** is without.
- una pizza con funghi = a pizza with mushrooms
- senza cipolla = without onion
? Un caffè [senza/con/per] zucchero. = A coffee without sugar.
? Una pizza [con/senza/di] prosciutto. = A pizza with ham.
# Some bread, some water
"Some" is **di** glued to il, la, lo and friends.
| di + il | **del** pane
| di + la | **della** carne
| di + l' | **dell'** acqua
| di + i | **dei** funghi
| di + le | **delle** olive
? Vorrei [del/della/dei] pane. = I'd like some bread.
? Vorrei [dell'/del/della] acqua. = I'd like some water.
? Vorrei [delle/dei/della] olive. = I'd like some olives.
`, `
vorrei|I would like
prendo|I'll have, I take
il conto|bill (in a restaurant)|🧾
il menù|menu
il cameriere|waiter
la colazione|breakfast
il pranzo|lunch
la cena|dinner
con|with
senza|without
il formaggio|cheese|🧀
il pomodoro|tomato|🍅
la carne|meat|🥩
il pesce|fish|🐟
il pollo|chicken|🍗
l'insalata|salad|🥗
il prosciutto|ham
i funghi|mushrooms|🍄
la cipolla|onion|🧅
il dolce|dessert|🍰
`, `
Vorrei una pizza con funghi. = I'd like a pizza with mushrooms.
Per me un'insalata, grazie. = A salad for me, thanks.
Un tavolo per due, per favore. = A table for two, please.
Prendo il pesce. = I'll have the fish.
Vorrei del formaggio. = I'd like some cheese.
Senza cipolla, per favore. = Without onion, please.
Il conto, per favore. = The bill, please.
La cena è alle otto. = Dinner is at eight.
Avete del latte? = Do you have any milk?
Cosa prendi? = What are you having?
Il dolce è buonissimo! = The dessert is delicious!
Vorrei un caffè senza zucchero. = I'd like a coffee without sugar.
`);

A.add('Sorrento', 'Everyday actions', 'Talk about what you do, using your first verb pattern', 'dash', `
# Verbs in -are
Take off **-are** and add the ending. Most Italian verbs work this way.
| io parl**o** | I speak
| tu parl**i** | you speak
| lui, lei parl**a** | he, she speaks
| noi parl**iamo** | we speak
| voi parl**ate** | you all speak
| loro parl**ano** | they speak
? Io [parlo/parli/parla] italiano. = I speak Italian.
? Tu [lavori/lavoro/lavora] a Napoli? = Do you work in Naples?
? Noi [mangiamo/mangiate/mangiano] alle otto. = We eat at eight.
? Loro [abitano/abita/abitiamo] qui. = They live here.
? Giulia [cucina/cucini/cucino] bene. = Giulia cooks well.
? Voi [ascoltate/ascoltiamo/ascolti] la musica. = You all are listening to the music.
# One form does three jobs
**Parlo** means I speak, I'm speaking and I do speak. For a question, just raise your voice. For "not", put **non** in front.
- Parli inglese? = Do you speak English?
- Non parlo francese. = I don't speak French.
! "Do you work here?" is [Lavori qui?/Fai lavoro qui?/Lavoro qui?]
? Non [lavoro/lavori/lavora] oggi. = I'm not working today.
? [Aspettiamo/Aspettate/Aspetto] il treno. = We're waiting for the train.
`, `
parlare|to speak
mangiare|to eat
lavorare|to work
abitare|to live (somewhere)
studiare|to study
comprare|to buy
guardare|to look at, watch
ascoltare|to listen to
cucinare|to cook
imparare|to learn
camminare|to walk
pagare|to pay
cercare|to look for
aspettare|to wait for
chiamare|to call
cominciare|to start
aiutare|to help
pensare|to think
oggi|today
sempre|always
`, `
Parlo inglese e un po' di italiano. = I speak English and a little Italian.
Dove abiti? = Where do you live?
Abito a Londra. = I live in London.
Lavori oggi? = Are you working today?
Mangiamo alle otto. = We eat at eight.
Studio italiano ogni giorno. = I study Italian every day.
Anna cucina molto bene. = Anna cooks very well.
Cerco la stazione. = I'm looking for the station.
Aspettiamo il treno. = We're waiting for the train.
I ragazzi ascoltano la musica. = The kids are listening to the music.
Non guardo la televisione. = I don't watch television.
Compro il pane e il latte. = I'm buying the bread and the milk.
`);

A.add('Amalfi', 'Read, write, sleep', 'Add the other two verb families', 'train', `
# Verbs in -ere and -ire
You already know most of the endings. Only three are new.
| io | legg**o** | dorm**o**
| tu | legg**i** | dorm**i**
| lui, lei | legg**e** | dorm**e**
| noi | legg**iamo** | dorm**iamo**
| voi | legg**ete** | dorm**ite**
| loro | legg**ono** | dorm**ono**
? Io [leggo/legge/leggi] il giornale. = I'm reading the newspaper.
? Tu [scrivi/scrivo/scrive] bene. = You write well.
? Noi [dormiamo/dormite/dormono] in albergo. = We're sleeping at the hotel.
? Loro [prendono/prende/prendete] il treno. = They're taking the train.
? Il treno [parte/parta/parti] alle nove. = The train leaves at nine.
# The -isc group
Some -ire verbs slip in **-isc-**, except for noi and voi: capire, finire, preferire, pulire.
| capi**sco** | capi**amo**
| capi**sci** | cap**ite**
| capi**sce** | capi**scono**
? Non [capisco/capo/capisce] la domanda. = I don't understand the question.
? Loro [preferiscono/preferono/preferiamo] il mare. = They prefer the sea.
? La lezione [finisce/fine/finisci] alle sei. = The lesson finishes at six.
? Voi [capite/capiscite/capiscono] l'italiano? = Do you all understand Italian?
`, `
leggere|to read
scrivere|to write|✍️
prendere|to take
vedere|to see
vivere|to live (be alive, reside)
mettere|to put
chiedere|to ask
rispondere|to answer
credere|to believe
perdere|to lose
dormire|to sleep|😴
aprire|to open
partire|to leave, depart
sentire|to hear, feel
capire|to understand
finire|to finish
preferire|to prefer
pulire|to clean
il giornale|newspaper|📰
la domanda|question|❓
`, `
Leggo un libro interessante. = I'm reading an interesting book.
Scrivi un messaggio a Luca? = Are you writing a message to Luca?
Prendiamo il treno delle nove. = We're taking the nine o'clock train.
Non capisco la domanda. = I don't understand the question.
A che ora parte il treno? = What time does the train leave?
Dormo bene al mare. = I sleep well at the seaside.
Vedi il mare? = Can you see the sea?
Preferisco il vino bianco. = I prefer white wine.
Il museo apre alle dieci. = The museum opens at ten.
Finiscono di lavorare alle cinque. = They finish working at five.
Perdo sempre le chiavi! = I always lose my keys!
Viviamo in una piccola città. = We live in a small town.
`);

A.add('Pompei', 'Where is it?', 'Ask questions and find your way', 'radio', `
# C'è and ci sono
**C'è** means there is. **Ci sono** means there are.
- C'è una banca qui vicino? = Is there a bank near here?
- Ci sono due bagni. = There are two bathrooms.
? [C'è/Ci sono/È] un bar in piazza. = There's a café in the square.
? [Ci sono/C'è/Sono] molti turisti. = There are many tourists.
? Non [c'è/ci sono/è] tempo. = There's no time.
# Question words
**Dove** where, **quando** when, **perché** why, **chi** who, **come** how, **cosa** what, **quanto** how much.
- Dov'è il bagno? = Where is the bathroom?
? [Dov'/Quand'/Com'] è la stazione? = Where is the station?
? [Quando/Dove/Come] apre il museo? = When does the museum open?
? [Perché/Chi/Cosa] studi italiano? = Why are you studying Italian?
? [Cosa/Chi/Quando] mangiamo? = What are we eating?
# Left, right, straight on
- a destra = on the right
- a sinistra = on the left
- sempre dritto = straight on
? Il bar è [a sinistra/a destra/dritto]. = The café is on the left.
? La stazione è qui [vicino/lontano/dritto]. = The station is near here.
`, `
dove|where
quando|when
perché|why, because
chi|who
cosa|what
come|how
quanto|how much
c'è|there is
ci sono|there are
qui|here
a destra|on the right|➡️
a sinistra|on the left|⬅️
dritto|straight on|⬆️
vicino|near
lontano|far
la piazza|square
la strada|street, road|🛣️
il bagno|bathroom|🚻
la farmacia|pharmacy
il museo|museum|🏛️
`, `
Scusi, dov'è il bagno? = Excuse me, where is the bathroom?
C'è una farmacia qui vicino? = Is there a pharmacy near here?
Ci sono tre ristoranti in piazza. = There are three restaurants in the square.
Il museo è a destra. = The museum is on the right.
La stazione non è lontana. = The station isn't far.
Quando parte il treno? = When does the train leave?
Perché studi italiano? = Why are you studying Italian?
Chi è? Sono io! = Who is it? It's me!
Cosa mangiamo stasera? = What are we eating tonight?
Sempre dritto, poi a sinistra. = Straight on, then left.
Quanto costa il biglietto? = How much does the ticket cost?
Non c'è problema. = No problem.
`);

A.add('Capri', 'What time is it?', 'Make plans by the hour, day and week', 'rain', `
# Telling the time
Say **sono le** and the number. One o'clock is **è l'una**. "At eight" is **alle otto**.
- Sono le tre. = It's three o'clock.
- Sono le sette e mezza. = It's half past seven.
- Sono le due e un quarto. = It's a quarter past two.
- Sono le sei meno un quarto. = It's a quarter to six.
? [Sono le/È le/Sono] cinque. = It's five o'clock.
? Sono le due e [mezza/un quarto/due]. = It's half past two.
? La cena è [alle/le/a] otto. = Dinner is at eight.
! "It's one o'clock" is [È l'una/Sono l'una/Sono le uno]
# How often
**sempre** always, **di solito** usually, **spesso** often, **a volte** sometimes. For never, wrap the verb: **non** ... **mai**.
- Non bevo mai caffè. = I never drink coffee.
? [Non/No/Mai] mangio mai carne. = I never eat meat.
? Non lavoro [mai/sempre/spesso] la domenica. = I never work on Sundays.
? Di solito [ceno/cena/cenare] alle otto. = I usually have dinner at eight.
# Every Monday
**Lunedì** is this Monday. **Il lunedì** is every Monday. Days take a small letter.
! "On Mondays", every week, is [il lunedì/lunedì/un lunedì]
? [La/Il/Lo] domenica dormo fino a tardi. = On Sundays I sleep in.
`, `
l'ora|hour
il giorno|day
la settimana|week
il mese|month
domani|tomorrow
ieri|yesterday
adesso|now
la mattina|morning|🌅
il pomeriggio|afternoon
la sera|evening
lunedì|Monday
martedì|Tuesday
mercoledì|Wednesday
giovedì|Thursday
venerdì|Friday
sabato|Saturday
domenica|Sunday
spesso|often
a volte|sometimes
mai|never
`, `
Che ore sono? = What time is it?
Sono le sette e mezza. = It's half past seven.
Ci vediamo domani alle nove. = See you tomorrow at nine.
La sera leggo un libro. = In the evening I read a book.
Non lavoro mai la domenica. = I never work on Sundays.
Il sabato dormo fino a tardi. = On Saturdays I sleep in.
Di solito pranziamo all'una. = We usually have lunch at one.
A volte mangio fuori. = Sometimes I eat out.
Oggi è venerdì! = Today is Friday!
Il museo è chiuso il lunedì. = The museum is closed on Mondays.
Il treno parte alle sei meno un quarto. = The train leaves at a quarter to six.
Parlo spesso con mia madre. = I often talk to my mother.
`);

/* ------------------------------ ROME ------------------------------ */
A.add('Trastevere', 'Can, want, must', 'Ask for help, make offers and say what you need to do', 'dash', `
# Three helpers
Put the full verb straight after them: Posso entrare? Voglio mangiare.
| | can | want | must
| io | posso | voglio | devo
| tu | puoi | vuoi | devi
| lui, lei | può | vuole | deve
| noi | possiamo | vogliamo | dobbiamo
| voi | potete | volete | dovete
| loro | possono | vogliono | devono
? [Posso/Puoi/Può] entrare? = May I come in?
? Tu [devi/devo/deve] studiare. = You have to study.
? Loro [vogliono/vuole/volete] mangiare. = They want to eat.
? Noi [dobbiamo/dovete/devono] partire. = We have to leave.
? [Puoi/Posso/Può] aiutarmi? = Can you help me? (to a friend)
? Anna [vuole/vuoi/voglio] un gelato. = Anna wants an ice cream.
# Two kinds of "can"
**Sapere** is knowing how. **Potere** is being free or allowed.
| io **so** | noi **sappiamo**
| tu **sai** | voi **sapete**
| lui, lei **sa** | loro **sanno**
- So nuotare. = I can swim. (I know how)
- Non posso nuotare oggi. = I can't swim today.
? [So/Posso/Devo] nuotare. = I know how to swim.
? Non [posso/so/devo] venire stasera, lavoro. = I can't come tonight, I'm working.
? Marta [sa/può/so] guidare. = Marta knows how to drive.
`, `
potere|to be able to, can
volere|to want
dovere|to have to, must
sapere|to know (a fact, how to)
conoscere|to know (a person, place)
entrare|to enter
usare|to use
provare|to try
nuotare|to swim|🏊
guidare|to drive
insieme|together
stasera|tonight
subito|right away
forse|maybe
certo|of course
tardi|late
presto|early, soon
troppo|too, too much
anche|also, too
ancora|still, again
`, `
Posso avere il conto? = Can I have the bill?
Vuoi un caffè? = Do you want a coffee?
Devo andare, è tardi. = I have to go, it's late.
Non posso venire stasera. = I can't come tonight.
Vogliamo mangiare insieme. = We want to eat together.
Sai dov'è la stazione? = Do you know where the station is?
Può ripetere, per favore? = Can you repeat that, please? (polite)
Dobbiamo partire subito. = We have to leave right away.
Conosci un buon ristorante? = Do you know a good restaurant?
So nuotare, ma non molto bene. = I can swim, but not very well.
Volete provare il gelato? = Do you all want to try the ice cream?
Possono usare il mio telefono. = They can use my phone.
`);

A.add('Termini', 'Going places', 'Travel by train, bus and plane', 'train', `
# Go, come, do, go out
The four most useful odd ones. Learn them once and you use them every day.
| | go | come | do | go out
| io | vado | vengo | faccio | esco
| tu | vai | vieni | fai | esci
| lui, lei | va | viene | fa | esce
| noi | andiamo | veniamo | facciamo | usciamo
| voi | andate | venite | fate | uscite
| loro | vanno | vengono | fanno | escono
? Dove [vai/va/vado]? = Where are you going?
? [Vengo/Viene/Vieni] con te. = I'm coming with you.
? Cosa [fate/fanno/facciamo] stasera? = What are you all doing tonight?
? Loro [escono/esce/uscite] il sabato. = They go out on Saturdays.
? Marco [va/vai/vado] a casa. = Marco is going home.
# To: a or in?
**a** for cities, **in** for countries and transport. **a** glues to il and la: al mare, alla stazione, all'aeroporto.
- Vado a Roma. = I'm going to Rome.
- Vado in Italia. = I'm going to Italy.
- Vado in treno. = I'm going by train.
? Vado [a/in/al] Firenze. = I'm going to Florence.
? Andiamo [in/a/al] Italia. = We're going to Italy.
? Andiamo [al/a/in] mare. = We're going to the seaside.
? Viaggio [in/a/al] treno. = I travel by train.
`, `
andare|to go
venire|to come
fare|to do, make
uscire|to go out
viaggiare|to travel
tornare|to come back, return
arrivare|to arrive
il treno|train|🚆
l'autobus|bus|🚌
la macchina|car|🚗
l'aereo|plane|✈️
la bicicletta|bicycle|🚲
il biglietto|ticket|🎫
il binario|platform (at a station)
l'aeroporto|airport
la fermata|stop (for a bus)|🚏
la valigia|suitcase|🧳
il viaggio|trip, journey
in ritardo|late, delayed
il mare|sea|🌊
`, `
Dove vai in vacanza? = Where are you going on vacation?
Vado a Roma in treno. = I'm going to Rome by train.
Vieni con noi al mare? = Are you coming to the seaside with us?
Un biglietto per Firenze, per favore. = A ticket to Florence, please.
Da quale binario parte? = Which platform does it leave from?
Il treno è in ritardo. = The train is late.
Usciamo stasera? = Shall we go out tonight?
Cosa fai domani? = What are you doing tomorrow?
Faccio colazione al bar. = I have breakfast at the café.
Torno a casa alle sei. = I get back home at six.
L'autobus arriva tra cinque minuti. = The bus arrives in five minutes.
Andiamo a piedi, non è lontano. = Let's walk, it isn't far.
`);

A.add('Via Condotti', 'Out shopping', 'Ask for sizes, colors and prices', 'memory', `
# This and that
**Questo** changes like any -o word. **Quello** copies il and lo: quel libro, quello zaino, quella borsa, quei libri, quelle scarpe.
- Questa borsa è bella. = This bag is beautiful.
- Vorrei quel libro. = I'd like that book.
? [Questa/Questo/Queste] borsa è bella. = This bag is beautiful.
? [Queste/Questi/Questa] scarpe sono comode. = These shoes are comfortable.
? Vorrei [quel/quello/quella] libro. = I'd like that book.
? [Quella/Quel/Quello] camicia costa troppo. = That shirt costs too much.
# How much?
**Quanto costa?** for one thing, **quanto costano?** for several. Tens: trenta 30, quaranta 40, cinquanta 50, sessanta 60, settanta 70, ottanta 80, novanta 90, cento 100.
? Quanto [costano/costa/costi] queste scarpe? = How much are these shoes?
? Quanto [costa/costano/costo] questa giacca? = How much is this jacket?
! 75 is [settantacinque/sessantacinque/settecinque]
! 40 is [quaranta/quattordici/quattrocento]
# Colors match too
una camicia ross**a**, due camicie ross**e**. But **blu**, **rosa** and **viola** never change.
? Una gonna [rossa/rosso/rosse]. = A red skirt.
? Due giacche [blu/blua/blue]. = Two blue jackets.
? I pantaloni [neri/nero/nere]. = The black pants.
`, `
questo|this
quello|that
il vestito|dress|👗
la camicia|shirt|👔
i pantaloni|pants|👖
le scarpe|shoes|👟
la giacca|jacket|🧥
la borsa|bag|👜
la taglia|size (clothes)
il prezzo|price
rosso|red|🔴
blu|blue|🔵
verde|green|🟢
giallo|yellow|🟡
nero|black|⚫
bianco|white|⚪
caro|expensive
economico|cheap
il negozio|shop
cento|one hundred|💯
`, `
Quanto costa questa borsa? = How much is this bag?
Posso provare quella giacca? = Can I try on that jacket?
È troppo cara per me. = It's too expensive for me.
Che taglia porta? = What size do you take? (polite)
Cerco una camicia bianca. = I'm looking for a white shirt.
Queste scarpe sono comode. = These shoes are comfortable.
Avete un'altra taglia? = Do you have another size?
Preferisco quello verde. = I prefer the green one.
Costa ottanta euro. = It costs eighty euros.
Posso pagare con la carta? = Can I pay by card?
I pantaloni neri sono in saldo. = The black pants are on sale.
Il negozio chiude alle sette. = The shop closes at seven.
`);

A.add('Tivoli', 'My people', 'Introduce your family and say what belongs to whom', 'dash', `
# My, your, his, her
These match **the thing owned**, not the owner. **Il suo libro** is both his book and her book.
| | il libro | la casa | i libri | le case
| my | il mio | la mia | i miei | le mie
| your | il tuo | la tua | i tuoi | le tue
| his, her | il suo | la sua | i suoi | le sue
| our | il nostro | la nostra | i nostri | le nostre
| your (all) | il vostro | la vostra | i vostri | le vostre
| their | il loro | la loro | i loro | le loro
? [La mia/Il mio/Le mie] macchina è vecchia. = My car is old.
? [I tuoi/Il tuo/Le tue] amici sono simpatici. = Your friends are nice.
? [Il nostro/La nostra/I nostri] treno parte adesso. = Our train is leaving now.
? Anna cerca [il suo/la sua/i suoi] telefono. = Anna is looking for her phone.
? [Le mie/I miei/La mia] scarpe sono nuove. = My shoes are new.
# Close family drops the il or la
One family member, no article: **mia madre**, **tuo fratello**. With several, it comes back: **i miei fratelli**. And **loro** always keeps it: **il loro padre**.
? [Mia/La mia/Mio] madre è di Napoli. = My mother is from Naples.
? [I miei/Miei/Mio] fratelli abitano a Milano. = My brothers live in Milan.
? Come si chiama [tuo/il tuo/tua] padre? = What's your father's name?
? [Suo/Il suo/Sua] marito è simpatico. = Her husband is nice.
`, `
la madre|mother
il padre|father
il fratello|brother
la sorella|sister
il figlio|son
la figlia|daughter
il marito|husband
la moglie|wife
i nonni|grandparents
i genitori|parents
il bambino|child, little boy|👶
la ragazza|girl|👧
il ragazzo|boy|👦
l'uomo|man|👨
la donna|woman|👩
lo zio|uncle
la zia|aunt
il cugino|cousin
sposato|married|💍
il nome|name
`, `
Mia sorella abita a Torino. = My sister lives in Turin.
Come si chiama tuo fratello? = What's your brother's name?
I miei genitori sono in pensione. = My parents are retired.
Questa è la mia famiglia. = This is my family.
Suo marito è molto simpatico. = Her husband is very nice.
Ho due figli, un maschio e una femmina. = I have two children, a boy and a girl.
I nostri nonni vivono con noi. = Our grandparents live with us.
La tua casa è bellissima! = Your house is gorgeous!
Sei sposato? = Are you married?
Nostro zio ha un ristorante. = Our uncle has a restaurant.
Le mie amiche arrivano domani. = My friends arrive tomorrow.
Dove lavora tua moglie? = Where does your wife work?
`);

A.add('Frascati', 'I like it', 'Share what you love, like and can\'t stand', 'radio', `
# It pleases me
Italian says "it is pleasing to me". One thing or an activity: **mi piace**. Several things: **mi piacciono**.
- Mi piace il caffè. = I like coffee.
- Mi piacciono i cani. = I like dogs.
- Mi piace cucinare. = I like cooking.
? Mi [piace/piacciono/piaccio] il gelato. = I like ice cream.
? Mi [piacciono/piace/piacere] i funghi. = I like mushrooms.
? Mi [piace/piacciono/piacciamo] leggere e viaggiare. = I like reading and traveling.
# Who likes it?
Swap **mi** for another person: **ti** you, **gli** him or them, **le** her, **ci** us, **vi** you all.
? [Ti/Tu/Te] piace Roma? = Do you like Rome?
? [Le/Lei/La] piace ballare. = She likes dancing.
? [Ci/Noi/Vi] piacciono le lasagne. = We like lasagne.
? [Gli/Lui/Lo] piace il calcio. = He likes soccer.
# Me too, me neither
- Anche a me! = Me too! (I like it as well)
- Neanche a me. = Me neither.
? Non ti piace il caffè? [Neanche/Anche/Non] a me! = You don't like coffee? Me neither!
? Ti piace ballare? [Anche/Neanche/Sì] a me! = You like dancing? Me too!
`, `
mi piace|I like (one thing)|👍
mi piacciono|I like (several things)
ballare|to dance|💃
cantare|to sing|🎤
giocare|to play (a game, a sport)
suonare|to play (an instrument)|🎸
il calcio|soccer|⚽
il film|film|🎬
la spiaggia|beach|🏖️
la montagna|mountain|⛰️
molto|very, a lot
poco|not much, little
abbastanza|quite, enough
soprattutto|above all
divertente|fun, funny
noioso|boring
preferito|favorite
il tempo libero|free time
neanche|neither, not even
odiare|to hate
`, `
Ti piace il calcio? = Do you like soccer?
Mi piace molto la tua città. = I really like your city.
Non mi piacciono i film noiosi. = I don't like boring films.
Cosa ti piace fare nel tempo libero? = What do you like doing in your free time?
A mia sorella piace cantare. = My sister likes singing.
Ci piace camminare in montagna. = We like walking in the mountains.
Anche a me! = Me too!
Qual è il tuo film preferito? = What's your favorite film?
Suono la chitarra, ma non molto bene. = I play the guitar, but not very well.
Il sabato giochiamo a calcio. = On Saturdays we play soccer.
Mi piace soprattutto il mare. = Above all I like the sea.
Vi piacciono le lasagne? = Do you all like lasagne?
`);

/* ------------------------------ TUSCANY ------------------------------ */
A.add('Firenze', 'Morning to night', 'Describe your day from waking up to bedtime', 'rain', `
# Verbs with myself, yourself
Many daily actions carry a small extra word that matches the person.
| io **mi** sveglio | I wake up
| tu **ti** svegli | you wake up
| lui, lei **si** sveglia | he, she wakes up
| noi **ci** svegliamo | we wake up
| voi **vi** svegliate | you all wake up
| loro **si** svegliano | they wake up
? [Mi/Ti/Si] alzo alle sette. = I get up at seven.
? A che ora [ti/si/vi] svegli? = What time do you wake up?
? Marco [si/mi/ti] veste in fretta. = Marco gets dressed quickly.
? Noi [ci/si/vi] divertiamo sempre. = We always have fun.
? I bambini si [addormentano/addormenta/addormentiamo] presto. = The children fall asleep early.
# Two places for the small word
With posso, voglio or devo it goes in front, or hooks onto the end of the full verb.
- Mi devo alzare presto. = I have to get up early.
- Devo alzarmi presto. = I have to get up early.
? Voglio [riposarmi/riposarsi/riposarti] un po'. = I want to rest a bit.
? Dobbiamo [prepararci/prepararsi/prepararmi]. = We have to get ready.
? [Ti/Tu/Si] devi vestire! = You have to get dressed!
? Non [mi/me/io] sento bene. = I don't feel well.
`, `
svegliarsi|to wake up
alzarsi|to get up
lavarsi|to wash (yourself)
vestirsi|to get dressed
prepararsi|to get ready
riposarsi|to rest
addormentarsi|to fall asleep
divertirsi|to have fun
sentirsi|to feel (well, tired)
sbrigarsi|to hurry up
la doccia|shower|🚿
i denti|teeth|🦷
il letto|bed|🛏️
la sveglia|alarm clock|⏰
prima|before, first
dopo|after, later
poi|then
ogni|every
tutto|everything, all
di solito|usually
`, `
Mi sveglio alle sette ogni giorno. = I wake up at seven every day.
Prima faccio la doccia, poi mi vesto. = First I shower, then I get dressed.
A che ora ti alzi? = What time do you get up?
Mi lavo i denti dopo colazione. = I brush my teeth after breakfast.
Ci divertiamo sempre con voi. = We always have fun with you.
Come ti senti oggi? = How do you feel today?
Devo sbrigarmi, sono in ritardo. = I have to hurry, I'm late.
Si addormenta davanti alla televisione. = He falls asleep in front of the television.
La domenica ci riposiamo. = On Sundays we rest.
I ragazzi si preparano per la festa. = The kids are getting ready for the party.
Vado a letto alle undici. = I go to bed at eleven.
Non mi sento bene. = I don't feel well.
`);

A.add('Siena', 'What I did', 'Talk about yesterday', 'dash', `
# Have + ato, uto, ito
Use avere and change the verb ending: parl**are** → parl**ato**, vend**ere** → vend**uto**, dorm**ire** → dorm**ito**.
- Ho mangiato una pizza. = I ate a pizza. (also: I have eaten a pizza)
- Abbiamo dormito bene. = We slept well.
? Ho [mangiato/mangiare/mangito] troppo. = I ate too much.
? [Abbiamo/Siamo/Avete] visitato il museo. = We visited the museum.
? Hai [dormito/dormuto/dormato] bene? = Did you sleep well?
? Hanno [venduto/vendito/vendato] la casa. = They sold the house.
# The rule breakers
The most common verbs are irregular. These ten carry most conversations.
| fare | **fatto** | dire | **detto**
| vedere | **visto** | leggere | **letto**
| scrivere | **scritto** | prendere | **preso**
| mettere | **messo** | aprire | **aperto**
| chiudere | **chiuso** | bere | **bevuto**
? Cosa hai [fatto/faciuto/fato] ieri? = What did you do yesterday?
? Ho [visto/vedato/vedito] un bel film. = I saw a good film.
? Ho [scritto/scrivuto/scrivito] una lettera. = I wrote a letter.
? Abbiamo [preso/prenduto/prendito] un taxi. = We took a taxi.
? Chi ha [detto/dicuto/dito] questo? = Who said this?
`, `
fatto|done, made
detto|said, told
visto|seen
preso|taken
letto|read (in the past)
scritto|written
aperto|open, opened
chiuso|closed
bevuto|drunk (from "to drink")
messo|put (in the past)
bere|to drink|🥤
dire|to say, tell
dimenticare|to forget
ricordare|to remember
incontrare|to meet
visitare|to visit (a place)
la settimana scorsa|last week
già|already
la lettera|letter|✉️
il regalo|gift|🎁
`, `
Ieri ho mangiato una pizza enorme. = Yesterday I ate a huge pizza.
Cosa hai fatto ieri sera? = What did you do last night?
Abbiamo visto un bel film. = We saw a good film.
Hai dormito bene? = Did you sleep well?
Non ho capito, può ripetere? = I didn't understand, can you repeat that? (polite)
Ho già prenotato il tavolo. = I've already booked the table.
Ha scritto una lettera a sua nonna. = She wrote a letter to her grandmother.
Avete preso le chiavi? = Did you all take the keys?
Ho dimenticato il suo nome. = I've forgotten his name.
Hanno bevuto due bottiglie di vino. = They drank two bottles of wine.
Ho incontrato Paolo la settimana scorsa. = I met Paolo last week.
Chi ha detto questo? = Who said this?
`);

A.add('Pisa', 'Where I went', 'Tell the story of a trip', 'memory', `
# Moving and changing use essere
Going, coming, arriving, leaving, being born, staying: these take **essere**, and the ending matches the person.
- Marco è andat**o** a Pisa. = Marco went to Pisa.
- Anna è andat**a** a Pisa. = Anna went to Pisa.
- Siamo partit**i** presto. = We left early.
? Anna è [andata/andato/andate] al mare. = Anna went to the seaside.
? I miei amici sono [arrivati/arrivato/arrivate] ieri. = My friends arrived yesterday.
? [Siamo/Abbiamo/Avete] partiti alle sei. = We left at six.
? Le mie sorelle sono [tornate/tornati/tornata] tardi. = My sisters came back late.
? Dove [sei/hai/è] nato? = Where were you born?
# So do the "mi, ti, si" verbs
- Mi sono svegliato tardi. = I woke up late. (a man speaking)
- Mi sono svegliata tardi. = I woke up late. (a woman speaking)
? Ci [siamo/abbiamo/sono] divertiti molto. = We had a lot of fun.
? Sara si è [alzata/alzato/alzati] presto. = Sara got up early.
# Which helper?
Ate **what**? Bought **what**? If the verb can answer "what?", use avere. If it is about going or becoming, use essere.
? [Ho/Sono/È] comprato un regalo. = I bought a gift.
? Sara [è/ha/hai] uscita con Paolo. = Sara went out with Paolo.
`, `
nascere|to be born
morire|to die
restare|to stay
diventare|to become
salire|to go up, get on
scendere|to go down, get off
cadere|to fall
passare|to pass, spend (time)
succedere|to happen
la vacanza|vacation
l'estate|summer
l'inverno|winter|⛄
la primavera|spring (season)|🌸
l'autunno|autumn|🍂
fa|ago
scorso|last (week, year)
l'albergo|hotel|🏨
la festa|party|🎉
solo|alone, only
il mondo|world|🌍
`, `
Sono andato a Pisa in treno. = I went to Pisa by train.
Anna è tornata ieri sera. = Anna came back last night.
Siamo arrivati in ritardo. = We arrived late.
Dove sei nata? = Where were you born? (to a woman)
Ci siamo divertiti un sacco! = We had loads of fun!
Due anni fa sono stata in Italia. = Two years ago I was in Italy. (a woman speaking)
Cos'è successo? = What happened?
È caduto dalla bicicletta. = He fell off his bicycle.
Sono rimasti in albergo. = They stayed at the hotel.
Mi sono svegliato alle dieci. = I woke up at ten.
L'estate è passata in fretta. = The summer went by quickly.
Sei mai stato a Venezia? = Have you ever been to Venice?
`);

A.add('Lucca', 'It, him, them', 'Stop repeating yourself', 'train', `
# Lo, la, li, le
Swap the thing for a tiny word and put it **before** the verb.
| him, it (il) | **lo** | lo vedo
| her, it (la) | **la** | la vedo
| them (i, gli) | **li** | li vedo
| them (le) | **le** | le vedo
? Il caffè? [Lo/La/Li] prendo senza zucchero. = Coffee? I have it without sugar.
? La pizza? [La/Lo/Le] mangio il sabato. = Pizza? I eat it on Saturdays.
? I biglietti? [Li/Le/Lo] compro io. = The tickets? I'll buy them.
? Le chiavi? Non [le/li/la] trovo! = The keys? I can't find them!
? [Ti/Te/Tu] amo. = I love you.
? Non [mi/me/io] capisce. = He doesn't understand me.
# In the past it agrees
Before ho, hai, ha, both lo and la shrink to **l'**, and the ending matches the thing.
- Anna? L'ho vista ieri. = Anna? I saw her yesterday.
- I libri? Li ho letti tutti. = The books? I've read them all.
? Le lettere? Le ho [scritte/scritto/scritti] ieri. = The letters? I wrote them yesterday.
? Anna? L'ho [vista/visto/viste] al bar. = Anna? I saw her at the café.
# Hooked on the end
With posso, voglio, devo you can hook it on: Voglio veder**lo**. Puoi aiutar**mi**?
? Puoi [aiutarmi/aiutarlo/aiutare]? = Can you help me?
? Voglio [vederla/vederlo/vederli]. = I want to see her.
`, `
amare|to love|❤️
trovare|to find
portare|to bring, wear
lasciare|to leave (something), let
mandare|to send
invitare|to invite
accompagnare|to go with, accompany
ringraziare|to thank
baciare|to kiss|💋
salutare|to greet, say goodbye to
il messaggio|message|💬
la foto|photo|📷
il documento|document|📄
il portafoglio|wallet
gli occhiali|glasses|👓
l'ombrello|umbrella|☂️
lo zaino|backpack|🎒
la tasca|pocket
qualcuno|someone
nessuno|nobody
`, `
Non lo so. = I don't know.
Ti amo. = I love you.
La conosco molto bene. = I know her very well.
Dove sono le chiavi? Non le trovo. = Where are the keys? I can't find them.
Ti chiamo domani. = I'll call you tomorrow.
L'ho vista al mercato. = I saw her at the market.
Puoi aiutarmi? = Can you help me?
Li abbiamo invitati a cena. = We invited them to dinner.
Vi accompagno alla stazione. = I'll take you all to the station.
Il film? L'ho già visto. = The film? I've already seen it.
Mi senti? = Can you hear me?
Nessuno ci ha salutati. = Nobody said hello to us.
`);

A.add('Chianti', 'Right now', 'Say what is happening and talk about the weather', 'rain', `
# I'm doing it now
**Sto, stai, sta, stiamo, state, stanno** plus **-ando** (for -are) or **-endo** (for the rest).
- Sto mangiando. = I'm eating.
- Stiamo partendo. = We're leaving.
? Sto [mangiando/mangendo/mangiare]. = I'm eating.
? Cosa stai [facendo/fando/fare]? = What are you doing?
? Loro [stanno/sono/sta] dormendo. = They're sleeping.
? [Stiamo/Siamo/State] partendo. = We're leaving.
# Just about to
**Stare per** plus the full verb means "about to".
- Sto per uscire. = I'm about to go out.
? Il film sta [per/a/di] cominciare. = The film is about to start.
? Stavo [per/di/a] chiamarti. = I was about to call you.
# Weather makes itself
Hot and cold use **fa**. Sun and wind use **c'è**. Rain and snow have their own verbs: **piove**, **nevica**.
? Oggi [fa/sta/ha] caldo. = It's hot today.
? [C'è/Fa/Ha] il sole. = It's sunny.
? D'inverno [nevica/nevicare/nevico] spesso. = In winter it often snows.
`, `
il tempo|weather, time
il sole|sun|☀️
la pioggia|rain|🌧️
piove|it's raining
nevica|it's snowing
il vento|wind|💨
la nuvola|cloud|☁️
il cielo|sky
la neve|snow|❄️
l'ombra|shade, shadow
l'albero|tree|🌳
il fiore|flower|🌹
la collina|hill
il fiume|river
il lago|lake
il bosco|woods|🌲
la campagna|countryside
l'uccello|bird|🐦
il cavallo|horse|🐎
l'uva|grapes|🍇
`, `
Che tempo fa oggi? = What's the weather like today?
Sta piovendo, prendi l'ombrello. = It's raining, take the umbrella.
Cosa stai facendo? = What are you doing?
Sto cucinando la cena. = I'm cooking dinner.
Sto per uscire. = I'm about to go out.
Fa freddo in montagna. = It's cold in the mountains.
Stiamo cercando un albergo. = We're looking for a hotel.
I bambini stanno giocando nel bosco. = The children are playing in the woods.
C'è il sole, ma tira vento. = It's sunny but windy.
Le colline sono verdi in primavera. = The hills are green in spring.
Scusa, stavo dormendo. = Sorry, I was sleeping.
Il treno sta arrivando. = The train is arriving.
`);
}
