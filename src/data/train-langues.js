  // ===== Banques de l'entraînement : langues =====
  // Anglais : 1000 mots les plus fréquents (classement : données de fréquence wordfreq, R. Speer, corpus multi-sources),
  // un mot par ligne, dans l'ordre de fréquence : mot|traduction(s)|catégorie|thème|pluriel irrégulier|emoji|exemple
  // Les lignes au-delà de la 1000e forment le palier « bonus » (mots utiles un peu moins fréquents).
  const EN_WORDS = `the|le/la/les|det|mots|||The cat is black.
to|à/vers|prep|mots|||I go to school.
and|et|conj|mots|||Tom and Lucy.
of|de|prep|mots|||a cup of tea
a|un/une|det|mots|||I have a dog.
in|dans/en|prep|mots|||The cat is in the box.
I|je|pron|mots|||I am happy.
for|pour|prep|mots|||This is for you.
that|cela/ce/que|pron|mots|||That is my bike.
you|tu/vous|pron|mots|||Are you ready?
it|il/elle/cela|pron|mots|||It is cold today.
on|sur|prep|mots|||The book is on the table.
with|avec|prep|mots|||Come with me!
this|ce/ceci/cette|det|mots|||This is my sister.
be|être|v|act|||I want to be a doctor.
as|comme|conj|mots|||as fast as a car
have|avoir|v|act|||I have two brothers.
at|à|prep|mots|||See you at school.
he|il|pron|mots|||He is my friend.
not|ne… pas/pas|adv|mots|||I am not tired.
by|par|prep|mots|||a book by Roald Dahl
but|mais|conj|mots|||It is small but strong.
from|de/depuis|prep|mots|||I am from France.
my|mon/ma/mes|det|mots|||My name is Léo.
or|ou|conj|mots|||Tea or coffee?
we|nous|pron|mots|||We are friends.
your|ton/ta/tes/votre/vos|det|mots|||What is your name?
all|tout/tous/toutes|det|mots|||All my friends are here.
so|donc/si|adv|mots|||I am so happy!
his|son/sa/ses (à lui)|det|mots|||This is his bag.
they|ils/elles|pron|mots|||They are at home.
me|me/moi|pron|mots|||Help me, please!
if|si|conj|mots|||If it rains, I stay home.
one|un|num|nb|||I have one cat.
can|pouvoir|v|act|||I can swim.
just|juste/seulement|adv|mots|||It's just a game.
like|aimer bien/comme|v|sent|||I like chocolate.
about|à propos de/environ|prep|mots|||a film about dogs
up|en haut/vers le haut|adv|espace|||Stand up!
out|dehors|adv|espace|||Get out!
what|quoi/que/quel|pron|mots|||What is this?
when|quand|adv|mots|||When is your birthday?
more|plus|adv|nb|||I want more cake.
do|faire|v|act|||Do your homework!
no|non|int|mots|||No, thank you.
who|qui|pron|mots|||Who is she?
their|leur/leurs|det|mots|||Their house is big.
there|là/là-bas/y|adv|espace|||There is a cat in the garden.
her|la/lui/son/sa (à elle)|pron|mots|||I like her dress.
which|lequel/quel|pron|mots|||Which one do you want?
time|temps/fois|n|temps||⏰|What time is it?
get|obtenir/recevoir/devenir|v|act|||I get up at seven.
would|conditionnel (ferait, voudrait…)|v|mots|||I would like a sandwich.
she|elle|pron|mots|||She is my teacher.
new|nouveau/neuf|adj|desc||🆕|I have a new phone.
people|gens/personnes|n|pers|||Many people live here.
how|comment|adv|mots|||How are you?
some|quelques/du/de la|det|nb|||I want some water.
also|aussi|adv|mots|||I also like music.
them|les/eux/elles|pron|mots|||I love them.
now|maintenant|adv|temps|||Do it now!
other|autre|adj|mots|||The other boys are here.
our|notre/nos|det|mots|||This is our school.
than|que (comparaison)|conj|mots|||He is taller than me.
good|bon/bien|adj|desc||👍|It's a good idea.
only|seulement/seul|adv|mots|||I have only one euro.
after|après|prep|temps|||after school
first|premier|num|nb||🥇|It's my first day.
him|le/lui|pron|mots|||I know him.
into|dans (vers l'intérieur)|prep|espace|||She jumps into the pool.
know|savoir/connaître|v|pens|||I know the answer.
see|voir|v|act||👀|I can see the sea.
two|deux|num|nb||2️⃣|two cats
make|faire/fabriquer|v|act|||Let's make a cake.
over|au-dessus de/fini|prep|espace|||The game is over.
think|penser/croire|v|pens|||I think so.
any|n'importe quel/du/aucun|det|mots|||Do you have any questions?
then|ensuite/alors|adv|temps|||First eat, then play.
could|pourrait/pouvait|v|mots|||Could you help me?
back|en arrière/de retour/dos|adv|espace|||I'll be back soon.
these|ces (ceux-ci)|det|mots|||These shoes are new.
us|nous|pron|mots|||Come with us!
want|vouloir|v|act|||I want an ice cream.
because|parce que|conj|mots|||I'm late because of the bus.
go|aller|v|act|||Let's go to the park.
well|bien|adv|desc|||She sings very well.
way|chemin/façon/moyen|n|espace|||This is the way to the station.
most|la plupart/le plus|adv|nb|||Most children like games.
much|beaucoup|adv|nb|||Thank you very much!
very|très|adv|mots|||It's very hot.
where|où|adv|mots|||Where do you live?
even|même|adv|mots|||Even my dad laughed.
should|devrait/devrais|v|mots|||You should sleep.
here|ici|adv|espace|||Come here!
need|avoir besoin de|v|act|||I need help.
really|vraiment|adv|mots|||I really like it.
right|correct/droit/à droite|adj|desc|||Turn right.
work|travail/travailler|n|trav||💼|My mum is at work.
year|an/année|n|temps|||I am ten years old.
day|jour/journée|n|temps||📅|Have a nice day!
too|aussi/trop|adv|mots|||It's too expensive.
before|avant|prep|temps|||Wash your hands before lunch.
why|pourquoi|adv|mots|||Why are you sad?
still|encore/toujours|adv|temps|||Are you still hungry?
take|prendre|v|act|||Take your coat.
many|beaucoup de/de nombreux|det|nb|||I have many friends.
never|jamais|adv|temps|||I never eat meat.
those|ces (ceux-là)|det|mots|||Look at those birds!
life|vie|n|pers|lives||Life is beautiful.
say|dire|v|comm|||Say hello!
world|monde|n|espace||🌍|the biggest city in the world
down|en bas/vers le bas|adv|espace|||Sit down, please.
great|génial/grand|adj|desc|||That's a great idea!
through|à travers|prep|espace|||We walk through the forest.
last|dernier|adj|temps|||last week
while|pendant que|conj|temps|||I read while I eat.
best|meilleur/le mieux|adj|desc||🏅|She is my best friend.
such|tel/si|det|mots|||It's such a nice day!
love|amour/aimer|n|sent||💕|I love you.
man|homme|n|pers|men|👨|The man is tall.
home|maison/chez soi|n|maison||🏡|I'm going home.
long|long|adj|desc|||She has long hair.
look|regarder|v|act|||Look at me!
something|quelque chose|pron|mots|||I want something to eat.
use|utiliser|v|act|||Can I use your pen?
same|même|adj|desc|||We have the same bag.
both|les deux|det|nb|||Both answers are correct.
every|chaque/tous les|det|nb|||I play every day.
come|venir|v|act|||Come here!
part|partie|n|mots|||part of the game
state|état|n|soc|||the United States
three|trois|num|nb||3️⃣|three apples
around|autour de|prep|espace|||We walk around the lake.
between|entre|prep|espace|||between you and me
always|toujours|adv|temps|||I always walk to school.
better|meilleur/mieux|adj|desc|||This one is better.
find|trouver|v|act|||I can't find my keys.
help|aider/aide|v|act||🆘|Can you help me?
high|haut/élevé|adj|desc|||a high mountain
little|petit/peu|adj|desc|||a little dog
old|vieux/âgé/ancien|adj|desc||👴|How old are you?
since|depuis|prep|temps|||since Monday
another|un autre/une autre|det|mots|||Another piece of cake?
own|propre (à soi)|adj|mots|||my own room
under|sous|prep|espace|||The cat is under the bed.
during|pendant|prep|temps|||during the holidays
game|jeu/partie|n|loisir||🎲|Let's play a game.
thing|chose|n|mots|||What is this thing?
give|donner|v|act||🎁|Give me the ball.
house|maison|n|maison||🏠|My house is small.
place|endroit/lieu|n|espace|||a nice place
school|école|n|ecole||🏫|I go to school by bus.
again|encore/de nouveau|adv|temps|||Try again!
next|prochain/suivant|adj|temps|||See you next week.
each|chaque|det|nb|||each student
without|sans|prep|mots|||tea without sugar
against|contre|prep|mots|||France against Spain
end|fin|n|temps||🔚|the end of the film
must|devoir|v|mots|||You must stop.
show|montrer/spectacle|v|act|||Show me your drawing.
big|grand/gros|adj|desc|||a big elephant
feel|sentir/ressentir|v|sent|||I feel tired.
sure|sûr|adj|desc|||Are you sure?
team|équipe|n|loisir|||my football team
ever|déjà/jamais (dans une question)|adv|temps|||Have you ever seen snow?
family|famille|n|pers||👪|my family
keep|garder|v|act|||Keep the change.
please|s'il te plaît/s'il vous plaît|adv|comm||🙏|A glass of water, please.
put|mettre/poser|v|act|||Put your bag here.
money|argent|n|trav||💰|I have no money.
free|libre/gratuit|adj|desc|||The museum is free.
second|deuxième/seconde|num|nb|||the second floor
someone|quelqu'un|pron|mots|||Someone is at the door.
away|loin/absent|adv|espace|||Go away!
left|gauche|adj|espace|||Turn left.
number|nombre/numéro|n|nb||🔢|my phone number
city|ville|n|ville|cities|🏙️|London is a big city.
lot|beaucoup (a lot of)|n|nb|||a lot of friends
name|nom/prénom|n|pers|||My name is Sam.
night|nuit|n|temps||🌙|Good night!
play|jouer|v|loisir|||Let's play outside.
until|jusqu'à|prep|temps|||until tomorrow
company|entreprise/compagnie|n|trav|||a big company
few|peu de/quelques|det|nb|||a few friends
let|laisser/permettre|v|act|||Let me help you.
real|vrai/réel|adj|desc|||Is it real?
different|différent|adj|desc|||We are different.
set|mettre/ensemble (de)|v|act|||Set the table.
however|cependant|adv|mots|||However, it is late.
god|dieu|n|soc|||the Greek gods
government|gouvernement|n|soc|||the French government
group|groupe|n|pers|||in groups of four
public|public|adj|soc|||a public library
top|sommet/haut|n|espace|||at the top of the hill
business|affaires/entreprise|n|trav|businesses||a family business
care|soin/s'occuper de|n|corps|||Take care!
start|commencer|v|act|||The film starts at eight.
system|système|n|pens|||the solar system
week|semaine|n|temps||🗓️|next week
already|déjà|adv|temps|||I've already finished.
anything|quelque chose/n'importe quoi|pron|mots|||Do you need anything?
case|cas/étui|n|mots|||in this case
nothing|rien|pron|mots|||Nothing is impossible.
person|personne|n|pers|people||She is a nice person.
today|aujourd'hui|adv|temps|||Today is Monday.
change|changer/changement|v|act|||Change your clothes.
enough|assez|adv|nb|||That's enough!
everything|tout|pron|mots|||Everything is fine.
full|plein|adj|desc|||The glass is full.
live|vivre/habiter|v|act|||I live in Paris.
point|point|n|mots|||You win a point.
read|lire|v|ecole||📖|I read a book every night.
yet|encore/déjà/pourtant|adv|temps|||Not yet!
bad|mauvais|adj|desc||👎|bad weather
four|quatre|num|nb||4️⃣|four legs
hard|dur/difficile|adj|desc|||This test is hard.
mean|vouloir dire/signifier|v|comm|||What does it mean?
once|une fois|adv|temps|||once a week
support|soutenir/soutien|v|soc|||I support my team.
tell|dire/raconter|v|comm|||Tell me a story.
music|musique|n|loisir||🎵|I love music.
power|pouvoir/puissance|n|soc|||the power of the king
stop|arrêter/s'arrêter|v|act||🛑|Stop talking!
water|eau|n|nat||💧|a glass of water
believe|croire|v|pens|||I believe you.
call|appeler|v|comm||📞|Call me tonight.
head|tête|n|corps|||My head hurts.
small|petit|adj|desc|||a small dog
white|blanc|adj|coul||⚪|white snow
far|loin|adv|espace|||It's not far.
job|travail/emploi/métier|n|trav|||a good job
side|côté|n|espace|||on the other side
though|pourtant/bien que|conj|mots|||It's cold, though.
try|essayer|v|act|||Try again.
yes|oui|int|mots||✅|Yes, please.
actually|en fait (faux ami : pas « actuellement »)|adv|mots|||Actually, I'm French.
later|plus tard|adv|temps|||See you later!
less|moins|adv|nb|||less sugar
line|ligne/file|n|mots|||Stand in line.
order|commander/ordre|n|trav|||Can I order now?
party|fête/parti (politique)|n|loisir|parties|🥳|a birthday party
run|courir|v|loisir||🏃|I run every morning.
service|service|n|trav|||a bus service
country|pays|n|espace|countries||France is a country.
open|ouvrir/ouvert|v|act|||Open the door.
season|saison|n|temps||🍂|the four seasons
thank|remercier|v|comm|||Thank you!
everyone|tout le monde|pron|pers|||Hello everyone!
general|général|adj|desc|||general knowledge
area|zone/région|n|espace|||a quiet area
black|noir|adj|coul||⚫|a black cat
law|loi|n|soc||⚖️|It's against the law.
together|ensemble|adv|mots|||Let's play together.
war|guerre|n|soc|||the Second World War
whole|entier/tout|adj|nb|||the whole day
car|voiture|n|ville||🚗|My dad has a red car.
face|visage|n|corps||🙂|Wash your face.
five|cinq|num|nb||5️⃣|five fingers
kind|gentil/sorte|adj|sent|||She is very kind.
maybe|peut-être|adv|mots|||Maybe tomorrow.
per|par|prep|nb|||once per day
president|président|n|soc|||the President of France
story|histoire (récit)|n|loisir|stories||Tell me a story.
course|cours/parcours|n|ecole|||Of course!
health|santé|n|corps|||Sport is good for your health.
hope|espérer/espoir|v|sent|||I hope you are well.
important|important|adj|desc|||It's very important.
least|le moins|adv|nb|||at least
news|nouvelles/informations|n|comm||📰|Good news!
within|à l'intérieur de/d'ici (temps)|prep|espace|||within an hour
able|capable|adj|desc|||I am able to swim.
book|livre|n|ecole||📕|Open your book.
early|tôt/en avance|adv|temps|||I get up early.
information|information(s)|n|comm|||more information
local|local|adj|espace|||the local shop
oh|oh|int|comm|||Oh, really?
post|poste/publication|n|comm|||a post on social media
video|vidéo|n|loisir||📹|a funny video
young|jeune|adj|desc|||a young girl
ago|il y a (temps)|adv|temps|||two years ago
social|social|adj|soc|||social networks
talk|parler/discuter|v|comm|||Let's talk.
court|tribunal/terrain (de sport)|n|soc|||a tennis court
fact|fait|n|pens|||In fact, she is right.
half|moitié/demi|n|nb|halves||half an hour
hand|main|n|corps||✋|Raise your hand.
level|niveau|n|ecole|||level one
mind|esprit|n|pens|||Never mind.
often|souvent|adv|temps|||I often go swimming.
single|seul/unique/célibataire|adj|nb|||a single ticket
become|devenir|v|act|||I want to become a vet.
body|corps|n|corps|bodies||the human body
control|contrôler/contrôle|v|act|||Control your dog!
death|mort (la)|n|pers|||life and death
food|nourriture|n|nour||🍽️|I like Italian food.
guy|gars/type|n|pers|||a nice guy
office|bureau (lieu)|n|trav||🏢|My mum works in an office.
pay|payer|v|trav|||Can I pay by card?
problem|problème|n|pens|||No problem!
south|sud|n|espace|||the south of France
true|vrai|adj|desc|||Is it true?
almost|presque|adv|nb|||It's almost ready.
history|histoire (le passé)|n|ecole||🏛️|I like history.
large|grand (faux ami : pas « large »)|adj|desc|||a large family
research|recherche|n|ecole|||medical research
room|pièce/chambre|n|maison|||my room
several|plusieurs|det|nb|||several times
university|université|n|ecole|universities|🎓|She goes to university.
win|gagner|v|loisir||🏆|We won the match!
wrong|faux/incorrect|adj|desc|||That's wrong.
along|le long de|prep|espace|||along the river
anyone|n'importe qui/quelqu'un|pron|mots|||Is anyone here?
else|d'autre/autre|adv|mots|||Anything else?
girl|fille|n|pers||👧|a little girl
matter|importer/compter|v|pens|||It doesn't matter.
pretty|joli/assez|adj|desc|||a pretty dress
remember|se souvenir de/se rappeler|v|pens|||I remember you.
air|air|n|nat|||fresh air
bit|petit morceau/un peu (a bit)|n|nb|||a bit tired
friend|ami/amie|n|pers|||He is my best friend.
hit|frapper|v|act|||Hit the ball.
nice|gentil/agréable/sympa|adj|desc|||Nice to meet you!
probably|probablement|adv|mots|||It will probably rain.
understand|comprendre|v|pens|||I don't understand.
class|classe/cours|n|ecole|||My class has 25 pupils.
close|fermer/proche|v|act|||Close the window.
idea|idée|n|pens||💡|Good idea!
international|international|adj|soc|||an international school
past|passé|n|temps|||in the past
possible|possible|adj|desc|||Is it possible?
cause|cause/causer|n|pens|||the cause of the fire
happy|heureux/content|adj|sent||😊|Happy birthday!
human|humain|adj|pers|||the human body
move|bouger/déménager|v|act|||Don't move!
question|question|n|ecole||❓|Can I ask a question?
series|série|n|loisir|series||a TV series
wait|attendre|v|act|||Wait for me!
woman|femme|n|pers|women|👩|a young woman
ask|demander|v|comm|||Ask your teacher.
community|communauté|n|soc|communities||the local community
data|données|n|comm|||computer data
late|tard/en retard|adj|temps|||Sorry, I'm late.
leave|partir/quitter/laisser|v|act|||I leave at eight.
north|nord|n|espace|||the North Pole
special|spécial|adj|desc|||a special day
watch|regarder/montre|v|act||⌚|I watch TV.
either|l'un ou l'autre/non plus|det|mots|||I don't like it either.
future|avenir/futur|n|temps|||in the future
light|lumière/léger|n|nat||🔆|Turn on the light.
low|bas|adj|desc|||a low wall
million|million|num|nb|||a million people
morning|matin|n|temps||🌅|Good morning!
police|police|n|soc||👮|Call the police!
short|court/petit|adj|desc|||short hair
stay|rester|v|act|||Stay here.
age|âge|n|pers|||at the age of ten
buy|acheter|v|trav||🛒|I want to buy a book.
deal|affaire/accord|n|trav|||It's a deal!
rather|plutôt|adv|mots|||I'd rather stay.
reason|raison|n|pens|||for this reason
red|rouge|adj|coul||🔴|a red apple
report|rapport/signaler|n|comm|||a school report
soon|bientôt|adv|temps|||See you soon!
third|troisième|num|nb||🥉|the third day
turn|tourner/tour|v|act|||It's your turn.
whether|si (… ou non)|conj|mots|||I don't know whether he is here.
among|parmi|prep|espace|||among friends
check|vérifier|v|act||☑️|Check your answers.
development|développement|n|trav|||child development
form|forme/formulaire|n|mots|||Fill in the form.
further|plus loin/supplémentaire|adv|espace|||further information
heart|cœur|n|corps||❤️|My heart beats fast.
myself|moi-même|pron|mots|||I did it myself.
yourself|toi-même/vous-même|pron|mots|||Help yourself!
act|agir/acte|v|act|||Act now!
although|bien que|conj|mots|||Although it's cold, I'm going out.
child|enfant|n|pers|children|🧒|The children are playing.
fire|feu/incendie|n|nat||🔥|a big fire
fun|amusement/amusant|n|loisir|||Have fun!
major|majeur/principal|adj|desc|||a major problem
media|médias|n|comm|||social media
phone|téléphone|n|comm||📱|Answer the phone!
art|art|n|loisir||🎨|an art gallery
behind|derrière|prep|espace|||behind the door
building|bâtiment/immeuble|n|ville|||a tall building
easy|facile|adj|desc|||It's easy!
market|marché|n|trav|||the fish market
near|près de|prep|espace|||near the school
plan|plan/projet|n|pens|||What's the plan?
political|politique|adj|soc|||a political party
quite|assez/tout à fait|adv|mots|||It's quite good.
six|six|num|nb||6️⃣|six eggs
west|ouest|n|espace|||the west coast
available|disponible|adj|desc|||Is it available?
education|éducation/enseignement|n|ecole|||physical education
final|final/dernier|adj|desc|||the final match
former|ancien (d'avant)|adj|desc|||a former president
front|devant/avant|n|espace|||in front of the house
list|liste|n|ecole||📋|a shopping list
ready|prêt|adj|desc|||Are you ready?
sometimes|parfois|adv|temps|||Sometimes I walk.
son|fils|n|pers|||their son
street|rue|n|ville|||in the street
bring|apporter/amener|v|act|||Bring your book.
college|université/établissement supérieur (faux ami : pas « collège »)|n|ecole|||She studies at college.
current|actuel|adj|temps|||the current president
example|exemple|n|ecole|||for example
experience|expérience (vécue)|n|pens|||work experience
meet|rencontrer|v|pers|||Nice to meet you.
program|programme|n|comm|||a TV program
type|type/sorte|n|mots|||What type of music?
baby|bébé|n|pers|babies|👶|a cute baby
chance|chance/occasion|n|sent|||a second chance
father|père|n|pers|||my father
March|mars|n|temps|||in March
process|processus|n|pens|||a long process
song|chanson|n|loisir||🎤|my favourite song
study|étudier|v|ecole|||I study English.
word|mot|n|ecole||🔤|a new word
across|de l'autre côté de/à travers|prep|espace|||across the street
action|action|n|act|||an action film
clear|clair|adj|desc|||Is that clear?
month|mois|n|temps|||There are twelve months in a year.
outside|dehors|adv|espace|||Let's play outside.
board|tableau/planche|n|ecole|||Look at the board.
cost|coûter|v|trav|||How much does it cost?
cut|couper|v|act||✂️|Cut the bread.
field|champ/domaine|n|nat||🌾|a field of wheat
instead|à la place|adv|mots|||Drink water instead.
main|principal|adj|desc|||the main street
moment|moment|n|temps|||Wait a moment.
mother|mère|n|pers|||my mother
road|route|n|ville||🛣️|Cross the road carefully.
town|ville (petite)|n|ville|||a small town
department|service/rayon/département|n|trav|||the toy department
energy|énergie|n|nat||⚡|solar energy
fight|se battre/combat|v|soc|||Don't fight!
fine|bien/amende|adj|desc|||I'm fine, thanks.
force|force|n|soc|||the air force
hear|entendre|v|corps||👂|I can hear music.
issue|question/problème|n|pens|||an important issue
price|prix|n|trav||🏷️|What's the price?
rest|repos/reste|n|act|||Take a rest.
space|espace|n|espace||🚀|travel in space
summer|été|n|temps|||in summer
term|trimestre/terme|n|ecole|||the summer term
wife|épouse/femme|n|pers|wives||his wife
beautiful|beau/belle|adj|desc|||a beautiful garden
date|date/rendez-vous|n|temps|||What's the date today?
land|terre/pays|n|nat|||a strange land
miss|manquer/rater|v|sent|||I miss you.
project|projet|n|ecole|||a school project
site|site|n|comm|||a building site
strong|fort|adj|desc||💪|He is very strong.
account|compte|n|trav|||a bank account
especially|surtout/particulièrement|adv|mots|||I like fruit, especially apples.
include|inclure/comprendre|v|act|||Breakfast is included.
June|juin|n|temps|||in June
period|période|n|temps|||a short period
position|position/poste|n|espace|||your position
record|enregistrer/record|v|loisir|||a world record
similar|semblable/similaire|adj|desc|||similar colours
total|total|adj|nb|||the total price
above|au-dessus de|prep|espace|||above the clouds
club|club|n|loisir|||a chess club
common|commun/courant|adj|desc|||a common name
film|film|n|loisir||🎬|a funny film
lead|mener/diriger|v|soc|||She leads the team.
likely|probable|adj|pens|||It's likely to rain.
military|militaire|adj|soc|||a military base
perfect|parfait|adj|desc|||Perfect!
personal|personnel|adj|desc|||a personal question
security|sécurité|n|soc|||airport security
share|partager|v|act|||Share your sweets.
TV|télé|n|comm||📺|I watch TV.
April|avril|n|temps|||in April
center|centre|n|espace|||the city center
couple|couple/quelques (a couple of)|n|pers|||a couple of days
dead|mort|adj|pers|||a dead tree
English|anglais|adj|ecole||🇬🇧|I speak English.
happen|arriver/se passer|v|act|||What happened?
hold|tenir|v|act|||Hold my hand.
industry|industrie|n|trav||🏭|the car industry
inside|à l'intérieur|adv|espace|||Come inside!
online|en ligne|adv|comm|||I play online.
player|joueur|n|loisir|||a football player
private|privé|adj|desc|||a private school
return|revenir/rendre|v|act|||Return the book.
sense|sens|n|pens|||It makes sense.
star|étoile/vedette|n|nat||⭐|a shining star
test|test/contrôle|n|ecole||📝|a maths test
view|vue|n|espace|||a beautiful view
break|casser/pause|v|act|||Don't break it!
British|britannique|adj|soc|||the British Museum
event|événement|n|temps|||a sports event
hour|heure (durée)|n|temps||🕐|one hour
member|membre|n|pers|||a member of the club
middle|milieu|n|espace|||in the middle
present|cadeau/présent|n|temps||🎁|a birthday present
result|résultat|n|ecole|||the results of the test
sorry|désolé|adj|sent|||I'm sorry!
training|entraînement/formation|n|loisir|||football training
wish|souhaiter/vœu|v|sent|||I wish you a happy birthday.
answer|répondre/réponse|v|ecole|||Answer the question.
boy|garçon|n|pers||👦|a little boy
design|conception/dessin|n|loisir|||a new design
finally|enfin/finalement|adv|temps|||Finally, we arrived.
gold|or|n|nat||🥇|a gold medal
guess|deviner|v|pens|||Guess what!
interest|intérêt|n|pens|||interest in music
July|juillet|n|temps|||in July
king|roi|n|soc||👑|the king and the queen
learn|apprendre|v|ecole|||I learn English.
policy|politique (mesures)|n|soc|policies||a new policy
society|société|n|soc|societies||modern society
alone|seul|adj|pers|||I live alone.
average|moyenne/moyen|n|nb|||above average
bank|banque|n|trav||🏦|I go to the bank.
certain|certain/sûr|adj|pens|||I'm certain.
church|église|n|ville|churches|⛪|an old church
east|est|n|espace|||the east of France
hot|chaud|adj|nat||🌡️|It's hot today.
medical|médical|adj|corps|||medical care
movie|film|n|loisir||🍿|Let's watch a movie.
original|original|adj|desc|||an original idea
park|parc|n|ville|||Let's go to the park.
performance|représentation/performance|n|loisir|||a great performance
press|presse/appuyer|n|comm|||Press the button.
role|rôle|n|loisir|||the main role
bill|facture/addition (restaurant)|n|trav|||The bill, please.
cool|frais/cool|adj|desc|||That's cool!
director|directeur/réalisateur|n|trav|||a film director
exactly|exactement|adv|mots|||Exactly!
ground|sol|n|espace|||on the ground
meeting|réunion|n|trav|||a meeting at ten
provide|fournir|v|act|||We provide food.
relationship|relation|n|pers|||a good relationship
September|septembre|n|temps|||in September
sound|son/sembler|n|loisir||🔊|That sounds good!
source|source|n|pens|||a source of energy
usually|d'habitude|adv|temps|||I usually walk to school.
value|valeur|n|pens|||the value of money
evidence|preuve(s) (faux ami : pas « évidence »)|n|soc|||There is no evidence.
follow|suivre|v|act|||Follow me!
official|officiel|adj|soc|||an official document
production|production|n|trav|||food production
rate|taux|n|nb|||the birth rate
round|rond|adj|coul|||a round table
save|sauver/économiser|v|act|||Save the planet!
stand|être debout/supporter|v|act|||Stand up!
stuff|trucs/affaires|n|mots|||my stuff
tax|impôt/taxe|n|trav|||taxes
whatever|n'importe quoi/quoi que|pron|mots|||Do whatever you want.
amount|quantité/montant|n|nb|||a large amount
blue|bleu|adj|coul||🔵|the blue sky
drive|conduire|v|ville|||My mum drives a bus.
eat|manger|v|nour||🍴|Let's eat!
fall|tomber/automne|v|act|||Don't fall!
fast|rapide/vite|adj|desc|||a fast car
feeling|sentiment|n|sent|||a strange feeling
green|vert|adj|coul||🟢|green grass
league|ligue/championnat|n|loisir|||the football league
management|gestion|n|trav|||time management
match|match/allumette|n|loisir|matches||a tennis match
model|modèle|n|loisir|||a model plane
picture|image/photo|n|loisir||🖼️|Draw a picture.
size|taille|n|desc|||What size are you?
step|pas/étape|n|act|||step by step
trust|faire confiance/confiance|v|sent|||Trust me!
central|central|adj|espace|||central heating
forward|en avant|adv|espace|||Step forward.
hey|hé|int|comm|||Hey, look!
key|clé|n|maison||🔑|Where are my keys?
mom|maman|n|pers|||I love you, Mom.
page|page|n|ecole||📄|Open your books at page ten.
range|gamme/éventail|n|nb|||a wide range
review|critique/révision|n|comm|||a film review
science|science|n|ecole||🧪|I love science.
trade|commerce|n|trav|||world trade
upon|sur|prep|espace|||Once upon a time…
various|divers/différents|adj|nb|||various colours
attention|attention|n|pens|||Pay attention!
brother|frère|n|pers|||my little brother
character|personnage/caractère|n|loisir|||my favourite character
chief|chef|n|trav|||the chief of police
cup|tasse/coupe|n|maison|||a cup of tea
football|football|n|loisir||⚽|We play football.
hate|détester|v|sent|||I hate spiders.
natural|naturel|adj|nat|||natural light
October|octobre|n|temps|||in October
property|propriété|n|trav|properties||private property
quality|qualité|n|desc|qualities||good quality
send|envoyer|v|comm|||Send me a message.
style|style|n|loisir|||her style
vote|voter/vote|v|soc||🗳️|Vote for me!
amazing|incroyable/génial|adj|desc|||That's amazing!
August|août|n|temps|||in August
blood|sang|n|corps||🩸|blood is red
complete|complet/terminer|adj|desc|||the complete list
dog|chien|n|anim||🐶|I have a dog.
economic|économique|adj|trav|||economic growth
language|langue/langage|n|ecole|||I speak three languages.
lord|seigneur|n|soc|||The Lord of the Rings
November|novembre|n|temps|||in November
oil|huile/pétrole|n|nour|||olive oil
serious|sérieux/grave|adj|desc|||Are you serious?
stage|scène/étape|n|loisir|||on stage
title|titre|n|ecole|||the title of the book
add|ajouter|v|act|||Add some salt.
article|article|n|comm|||a newspaper article
attack|attaque/attaquer|n|soc|||a shark attack
born|né|adj|pers|||I was born in 2015.
decision|décision|n|pens|||a difficult decision
enjoy|apprécier/profiter de|v|sent|||Enjoy your meal!
entire|entier|adj|nb|||the entire class
French|français|adj|ecole||🇫🇷|I am French.
January|janvier|n|temps|||in January
kill|tuer|v|soc|||Smoking kills.
perhaps|peut-être|adv|mots|||Perhaps tomorrow.
poor|pauvre|adj|desc|||a poor family
release|libérer/sortir (un film)|v|loisir|||The film was released in May.
situation|situation|n|pens|||a difficult situation
technology|technologie|n|ecole|technologies||new technology
website|site web|n|comm||🌐|our school website
choice|choix|n|pens|||a good choice
code|code|n|comm|||a secret code
continue|continuer|v|act|||Continue reading.
council|conseil|n|soc|||the town council
cover|couvrir/couverture|v|act|||Cover your mouth.
currently|actuellement|adv|temps|||She is currently in London.
door|porte|n|maison||🚪|Close the door.
election|élection|n|soc|||the presidential election
European|européen|adj|soc||🇪🇺|the European Union
financial|financier|adj|trav|||financial help
foreign|étranger|adj|soc|||a foreign language
hair|cheveux|n|corps||💇|She has long hair.
increase|augmenter|v|nb|||Prices increase.
legal|légal|adj|soc|||It's legal.
lose|perdre|v|act|||Don't lose your keys.
pick|choisir/cueillir|v|act|||Pick a card.
race|course (compétition)|n|loisir|||a horse race
seem|sembler|v|pens|||You seem tired.
seven|sept|num|nb||7️⃣|seven days
sign|panneau/signe/signer|n|comm|||a road sign
simple|simple|adj|desc|||a simple question
simply|simplement|adv|mots|||Simply click here.
staff|personnel|n|trav|||the school staff
super|super|adj|desc|||Super!
union|union/syndicat|n|soc|||the European Union
walk|marcher/promenade|v|act||🚶|I walk to school.
bed|lit|n|maison||🛏️|Go to bed!
career|carrière|n|trav|||a long career
crazy|fou|adj|sent|||You're crazy!
daily|quotidien|adj|temps|||daily life
daughter|fille (enfant)|n|pers|||their daughter
December|décembre|n|temps|||in December
die|mourir|v|pers|||Plants die without water.
difficult|difficile|adj|desc|||a difficult exercise
figure|chiffre/silhouette|n|nb|||sales figures
hospital|hôpital|n|corps||🏥|He is in hospital.
loss|perte|n|nb|||weight loss
modern|moderne|adj|desc|||modern art
paper|papier/journal|n|ecole|||a piece of paper
popular|populaire|adj|desc|||a popular song
safe|en sécurité/sûr|adj|desc|||You are safe here.
version|version|n|mots|||the French version
voice|voix|n|corps||🗣️|a beautiful voice
whose|à qui/dont|pron|mots|||Whose bag is this?
army|armée|n|soc|armies||the army
earth|terre (planète)|n|nat||🌎|The Earth is round.
forget|oublier|v|pens|||Don't forget your bag.
goal|but/objectif|n|loisir||🥅|What a goal!
huge|énorme|adj|desc|||a huge house
internet|Internet|n|comm|||on the internet
listen|écouter|v|act||🎧|Listen to me.
okay|d'accord|int|comm||👌|Okay, let's go.
practice|entraînement/pratique|n|loisir|||piano practice
sea|mer|n|nat||🌊|I swim in the sea.
sir|monsieur|n|pers|||Yes, sir.
success|succès/réussite|n|trav|||a big success
towards|vers|prep|espace|||He walks towards me.
access|accès|n|espace|||internet access
base|base|n|mots|||a military base
below|en dessous de|prep|espace|||below zero
deep|profond|adj|desc|||a deep lake
mark|note/marque|n|ecole|||a good mark
offer|offrir/offre|v|trav|||a special offer
pass|passer/réussir (un examen)|v|ecole|||I passed my test!
professional|professionnel|adj|trav|||a professional player
risk|risque|n|pens|||Don't take risks.
sleep|dormir|v|act||😴|I sleep eight hours.
table|table/tableau|n|maison|||Set the table.
ten|dix|num|nb||🔟|ten fingers
truth|vérité|n|pens|||Tell the truth.
ball|balle/ballon|n|loisir||🏐|Throw the ball.
box|boîte|n|maison|boxes|📦|a box of chocolates
build|construire|v|act||🏗️|They build a house.
card|carte|n|loisir||🃏|a birthday card
dark|sombre/foncé|adj|coul|||It's dark outside.
district|quartier/district|n|ville|||a quiet district
mine|le mien/la mienne|pron|mots|||This pen is mine.
minister|ministre|n|soc|||the Prime Minister
note|note/mot|n|ecole||🗒️|Take notes.
percent|pour cent|n|nb||💯|fifty percent
piece|morceau|n|nb|||a piece of cake
recent|récent|adj|temps|||a recent photo
straight|droit/tout droit|adj|espace|||Go straight on.
visit|visiter/rendre visite à|v|loisir|||Visit your grandma.
wall|mur|n|maison||🧱|a white wall
culture|culture|n|loisir|||British culture
February|février|n|temps|||in February
growth|croissance|n|nb|||economic growth
officer|officier/agent|n|soc|||a police officer
pain|douleur (faux ami : pas « pain »)|n|corps|||I have a pain in my back.
respect|respect/respecter|n|soc|||Respect others.
response|réponse|n|comm|||a quick response
river|rivière/fleuve|n|nat||🏞️|The Thames is a river.
rock|rocher/roche|n|nat||🪨|a big rock
speak|parler|v|comm|||Do you speak French?
specific|précis/spécifique|adj|desc|||a specific question
standard|norme/niveau|n|desc|||high standards
tonight|ce soir|adv|temps|||See you tonight.
write|écrire|v|ecole||✍️|Write your name.
album|album|n|loisir|||a photo album
century|siècle|n|temps|centuries||the 21st century
charge|frais/charger|n|trav|||free of charge
cold|froid/rhume|adj|nat||🥶|It's cold today.
create|créer|v|act|||Create a story.
effect|effet|n|pens|||special effects
eight|huit|num|nb||8️⃣|eight legs
except|sauf|prep|mots|||everyone except me
eye|œil|n|corps||👁️|She has blue eyes.
funny|drôle|adj|sent||😂|a funny story
network|réseau|n|comm|||social networks
peace|paix|n|soc||🕊️|peace and love
recently|récemment|adv|temps|||I recently moved.
store|magasin|n|ville||🏪|a big store
student|élève/étudiant|n|ecole||🧑‍🎓|a good student
tomorrow|demain|adv|temps|||See you tomorrow!
track|piste/chemin|n|loisir|||a race track
weight|poids|n|nb|||my weight
ahead|devant/en avance|adv|espace|||Go ahead!
allow|permettre/autoriser|v|soc|||Phones are not allowed.
association|association|n|soc|||a sports association
beat|battre|v|loisir|||We beat them 3-0.
brown|marron/brun|adj|coul||🟤|brown eyes
capital|capitale|n|soc|||Paris is the capital of France.
Chinese|chinois|adj|ecole||🇨🇳|Chinese food
committee|comité|n|soc|||the school committee
conference|conférence|n|comm|||a conference
difference|différence|n|pens|||What's the difference?
double|double|adj|nb|||a double room
expect|s'attendre à|v|pens|||I expect rain.
gas|gaz/essence|n|nat|||natural gas
island|île|n|nat||🏝️|a small island
normal|normal|adj|desc|||It's normal.
population|population|n|soc|||the population of France
potential|potentiel|adj|pens|||a potential problem
pressure|pression|n|nat|||air pressure
radio|radio|n|comm||📻|I listen to the radio.
Russian|russe|adj|ecole||🇷🇺|Russian music
station|gare/station|n|ville||🚉|the train station
text|texte|n|ecole|||Read the text.
treatment|traitement|n|corps|||medical treatment
western|occidental|adj|espace|||Western Europe
beginning|début|n|temps|||the beginning of the story
campaign|campagne (politique)|n|soc|||an election campaign
certainly|certainement|adv|mots|||Certainly!
completely|complètement|adv|mots|||I completely forgot.
content|contenu|n|comm|||the content of the book
credit|crédit|n|trav|||a credit card
cross|traverser/croix|v|ville||❌|Cross the street.
despite|malgré|prep|mots|||despite the rain
female|féminin/femelle|adj|pers|||a female cat
focus|se concentrer|v|pens|||Focus on your work.
hi|salut|int|comm||👋|Hi, I'm Tom!
husband|mari|n|pers|||her husband
ice|glace (eau gelée)|n|nat||🧊|ice and snow
individual|individu/individuel|n|pers|||each individual
interesting|intéressant|adj|desc|||an interesting book
join|rejoindre/s'inscrire à|v|act|||Join the club!
message|message|n|comm||✉️|Send me a message.
nearly|presque|adv|nb|||It's nearly ten.
particular|particulier|adj|desc|||in particular
previous|précédent|adj|temps|||the previous page
quickly|rapidement|adv|desc|||Come quickly!
region|région|n|espace|||the Paris region
section|section/partie|n|mots|||the sports section
sort|sorte|n|mots|||all sorts of games
speed|vitesse|n|desc|||at full speed
travel|voyager|v|ville||🧳|I love to travel.
consider|considérer/envisager|v|pens|||Consider your answer.
contact|contact|n|comm|||Keep in contact.
drop|laisser tomber/goutte|v|act|||Don't drop it!
fair|juste/équitable|adj|soc|||It's not fair!
kid|gamin/enfant|n|pers|||The kids are at school.
link|lien|n|comm|||Click on the link.
positive|positif|adj|pens|||Be positive!
sale|vente/soldes|n|trav|||on sale
throughout|tout au long de|prep|temps|||throughout the year
tour|visite/tournée|n|loisir|||a guided tour
welcome|bienvenue|int|comm||👋|Welcome to London!
absolutely|absolument|adv|mots|||Absolutely!
additional|supplémentaire|adj|nb|||additional information
beyond|au-delà de|prep|espace|||beyond the mountains
extra|supplémentaire|adj|nb|||extra time
immediately|immédiatement|adv|temps|||Come immediately.
minute|minute|n|temps||⏱️|Wait a minute!
nature|nature|n|nat||🌿|I love nature.
quick|rapide|adj|desc|||a quick lunch
sell|vendre|v|trav|||They sell bread.
significant|important/significatif|adj|desc|||a significant change
unless|à moins que|conj|mots|||unless it rains
agree|être d'accord|v|pens|||I agree with you.
clean|propre/nettoyer|adj|maison||🧽|Clean your room!
computer|ordinateur|n|comm||💻|a new computer
construction|construction|n|trav|||under construction
episode|épisode|n|loisir|||the last episode
favorite|préféré|adj|sent|||my favorite colour
income|revenu|n|trav|||a low income
justice|justice|n|soc|||justice for all
manager|responsable/directeur|n|trav|||the shop manager
movement|mouvement|n|act|||a quick movement
photo|photo|n|loisir||📷|Take a photo.
safety|sécurité|n|soc|||safety first
scene|scène|n|loisir|||the last scene
spend|dépenser/passer (du temps)|v|trav|||I spend my holidays here.
statement|déclaration|n|comm|||an official statement
sun|soleil|n|nat||☀️|The sun is shining.
ability|capacité|n|pens|abilities||the ability to read
coach|entraîneur/car (bus)|n|loisir|||our football coach
collection|collection|n|loisir|||a stamp collection
definitely|sans aucun doute/vraiment|adv|mots|||I'll definitely come.
Friday|vendredi|n|temps|||on Friday
heavy|lourd|adj|desc|||a heavy bag
knowledge|connaissance(s)|n|pens|||general knowledge
search|chercher/recherche|v|act||🔍|Search the internet.
subject|matière/sujet|n|ecole|||My favourite subject is maths.
train|train/s'entraîner|n|ville||🚆|by train
wide|large|adj|desc|||a wide river
wow|ouah|int|comm|||Wow!
author|auteur|n|ecole|||the author of the book
claim|affirmer/prétendre|v|comm|||He claims he is right.
dad|papa|n|pers|||My dad is a cook.
fear|peur|n|sent||😨|fear of spiders
fit|en forme/aller (vêtement)|adj|corps|||I keep fit.
generally|généralement|adv|mots|||I generally walk.
German|allemand|adj|ecole||🇩🇪|a German car
global|mondial|adj|espace|||global warming
hotel|hôtel|n|ville||🏨|a hotel room
judge|juge/juger|n|soc|||The judge is fair.
lady|dame|n|pers|ladies||an old lady
leader|chef/dirigeant|n|soc|||the team leader
letter|lettre|n|comm|||a letter from my aunt
material|matériau/matière|n|nat|||natural materials
nobody|personne (aucun)|pron|mots|||Nobody knows.
opportunity|occasion/opportunité|n|trav|opportunities||a great opportunity
plus|plus|prep|nb||➕|Two plus two is four.
product|produit|n|trav|||a new product
regular|régulier|adj|desc|||a regular verb
secretary|secrétaire|n|trav|secretaries||the school secretary
sister|sœur|n|pers|||my big sister
unit|unité|n|nb|||a unit of length
annual|annuel|adj|temps|||an annual festival
anymore|ne… plus|adv|temps|||I don't play anymore.
bar|bar/barre|n|ville|||a chocolate bar
battle|bataille|n|soc|||the Battle of Hastings
brain|cerveau|n|corps||🧠|Use your brain!
contract|contrat|n|trav|||a work contract
degree|degré/diplôme|n|ecole|||It's 20 degrees.
floor|sol/étage|n|maison|||on the first floor
hurt|blesser/faire mal|v|corps|||My leg hurts.
image|image|n|loisir|||an image of a cat
insurance|assurance|n|trav|||car insurance
majority|majorité|n|soc|||the majority of people
opinion|opinion/avis|n|pens|||In my opinion…
physical|physique|adj|corps|||physical exercise
reach|atteindre|v|act|||I can't reach the top.
rule|règle|n|soc|||the rules of the game
stupid|stupide/bête|adj|desc|||a stupid mistake
successful|qui réussit/couronné de succès|adj|trav|||a successful film
active|actif|adj|desc|||an active life
approach|approche/s'approcher|n|pens|||a new approach
cancer|cancer|n|corps|||cancer research
civil|civil|adj|soc|||civil rights
dance|danser/danse|v|loisir||💃|Let's dance!
defense|défense|n|soc|||the defense of the team
direction|direction|n|espace|||in the right direction
independent|indépendant|adj|soc|||an independent country
master|maître|n|soc|||a chess master
none|aucun|pron|nb|||None of them came.
ship|navire/bateau|n|ville||🚢|a big ship
weekend|week-end|n|temps|||Have a nice weekend!
wonder|se demander|v|pens|||I wonder why.
worst|le pire|adj|desc|||the worst day ever
awesome|génial|adj|desc|||That's awesome!
band|groupe (de musique)|n|loisir||🎸|a rock band
beach|plage|n|nat|beaches|🏖️|Let's go to the beach.
cash|argent liquide|n|trav||💵|I pay in cash.
commercial|commercial|adj|trav|||a commercial area
effort|effort|n|act|||Make an effort.
fan|fan/ventilateur|n|loisir|||a football fan
imagine|imaginer|v|pens|||Imagine a world without cars.
impact|impact|n|pens|||a big impact
lack|manque|n|nb|||a lack of sleep
multiple|multiple|adj|nb|||multiple choice
operation|opération|n|corps|||a heart operation
organization|organisation|n|soc|||a charity organization
protect|protéger|v|act|||Protect the planet.
secret|secret|n|comm||🤫|Can you keep a secret?
spring|printemps/ressort|n|temps||🌸|in spring
Sunday|dimanche|n|temps|||on Sunday
wear|porter (un vêtement)|v|act|||I wear a uniform.
address|adresse|n|comm|addresses||What's your address?
analysis|analyse|n|pens|analyses||a text analysis
anyway|de toute façon|adv|mots|||Anyway, let's go.
choose|choisir|v|pens|||Choose a colour.
Christmas|Noël|n|temps||🎄|Merry Christmas!
color|couleur|n|coul||🌈|What's your favourite color?
competition|compétition/concours|n|loisir|||a drawing competition
direct|direct|adj|desc|||a direct flight
dream|rêve/rêver|n|pens||💭|Sweet dreams!
easily|facilement|adv|desc|||I can do it easily.
finish|finir|v|act|||Finish your homework.
literally|littéralement|adv|mots|||I literally ran.
luck|chance|n|sent||🍀|Good luck!
marriage|mariage (union)|n|pers|||a happy marriage
necessary|nécessaire|adj|desc|||Is it necessary?
rich|riche|adj|trav|||a rich man
skin|peau|n|corps|||soft skin
sweet|sucré/bonbon/gentil|adj|nour||🍬|I love sweets.
thus|ainsi/donc|adv|mots|||thus
touch|toucher|v|corps|||Don't touch!
yesterday|hier|adv|temps|||I saw her yesterday.
damage|dégâts/abîmer|n|nat|||storm damage
directly|directement|adv|mots|||Go directly home.
disease|maladie|n|corps|||a rare disease
doctor|médecin/docteur|n|corps||🧑‍⚕️|Go to the doctor.
doubt|doute|n|pens|||No doubt!
drink|boire/boisson|v|nour||🥤|Drink some water.
fish|poisson|n|anim|fish|🐟|I like fish.
glad|content|adj|sent|||I'm glad to see you.
grow|grandir/pousser|v|nat||🌱|Plants grow fast.
machine|machine|n|trav|||a washing machine
notice|remarquer|v|pens|||Did you notice?
professor|professeur (d'université)|n|ecole|||a history professor
sit|s'asseoir|v|act||🪑|Sit down, please.
trip|voyage/excursion|n|loisir|||a school trip
basic|de base|adj|desc|||basic English
captain|capitaine|n|loisir|||the team captain
carry|porter|v|act|||Carry my bag.
crime|crime/délit|n|soc|||a serious crime
effective|efficace|adj|desc|||an effective method
explain|expliquer|v|ecole|||Explain the rule.
male|masculin/mâle|adj|pers|||a male lion
plant|plante/usine|n|nat||🪴|Water the plants.
reality|réalité|n|pens|realities||in reality
spot|endroit/tache|n|espace|||a nice spot
winter|hiver|n|temps||❄️|in winter
worse|pire|adj|desc|||It's getting worse.
advice|conseil(s)|n|comm|||good advice
agreement|accord|n|soc|||a peace agreement
award|prix/récompense|n|loisir|||She won an award.
block|bloc/pâté de maisons|n|ville|||around the block
broken|cassé|adj|desc|||a broken leg
challenge|défi|n|loisir|||a big challenge
Christian|chrétien|adj|soc|||a Christian church
comment|commentaire|n|comm|||Leave a comment.
equipment|équipement/matériel|n|loisir|||sports equipment
eventually|finalement (faux ami : pas « éventuellement »)|adv|temps|||Eventually, we found it.
holy|saint/sacré|adj|soc|||a holy place
nation|nation|n|soc|||the United Nations
otherwise|sinon|adv|mots|||Hurry, otherwise we'll be late.
primary|primaire/principal|adj|ecole|||primary school
purpose|but/objectif|n|pens|||the purpose of the game
responsible|responsable|adj|soc|||Who is responsible?
shop|magasin/boutique|n|ville||🛍️|a toy shop
sick|malade|adj|corps||🤒|I feel sick.
teacher|professeur/enseignant|n|ecole||🧑‍🏫|My teacher is nice.
theory|théorie|n|pens|theories||a theory
agency|agence|n|trav|agencies||a travel agency
avoid|éviter|v|act|||Avoid sugar.
camera|appareil photo/caméra|n|loisir||🎥|a digital camera
catch|attraper|v|act|||Catch the ball!
cell|cellule|n|nat|||a blood cell
coast|côte|n|nat|||the French coast
drug|médicament/drogue|n|corps||💊|a new drug
economy|économie|n|trav|economies||the world economy
environment|environnement|n|nat|||Protect the environment.
foot|pied|n|corps|feet|🦶|on foot
hall|salle/couloir|n|maison|||the school hall
meaning|sens/signification|n|comm|||the meaning of a word
mission|mission|n|trav|||a space mission
nine|neuf|num|nb||9️⃣|nine o'clock
politics|politique (la)|n|soc|||I'm interested in politics.
Saturday|samedi|n|temps|||on Saturday
therefore|donc/par conséquent|adv|mots|||therefore
trial|procès/essai|n|soc|||a fair trial
weather|temps (météo)|n|nat||🌦️|What's the weather like?
activity|activité|n|loisir|activities||outdoor activities
application|candidature/application|n|comm|||a job application
coffee|café|n|nour||☕|a cup of coffee
complex|complexe|adj|desc|||a complex problem
condition|condition/état|n|pens|||in good condition
division|division|n|nb|||long division
evening|soir/soirée|n|temps||🌆|Good evening!
flight|vol (en avion)|n|ville||✈️|a long flight
freedom|liberté|n|soc|||freedom of speech
heat|chaleur|n|nat|||the summer heat
interview|entretien/interview|n|comm|||a job interview
library|bibliothèque (faux ami : pas « librairie »)|n|ecole|libraries|📚|the school library
location|emplacement (faux ami : pas « location »)|n|espace|||a good location
queen|reine|n|soc||👸|the Queen of England
accept|accepter|v|pens|||I accept.
actual|réel (faux ami : pas « actuel »)|adj|desc|||the actual price
appear|apparaître/sembler|v|act|||A rainbow appeared.
attempt|tentative/essayer|n|act|||first attempt
channel|chaîne (télé)|n|comm|||a TV channel
distance|distance|n|espace|||a long distance
exchange|échange|n|trav|||a school exchange
fat|gros/graisse|adj|corps|||a fat cat
glass|verre|n|maison|glasses|🥛|a glass of milk
mobile|mobile/portable|adj|comm|||a mobile phone
powerful|puissant|adj|desc|||a powerful engine
protection|protection|n|soc|||sun protection
receive|recevoir|v|act|||I received a letter.
religious|religieux|adj|soc|||a religious festival
ride|faire du (vélo, cheval)|v|loisir||🚲|I ride my bike.
royal|royal|adj|soc|||the royal family
screen|écran|n|comm||🖥️|a big screen
serve|servir|v|act|||Dinner is served.
slow|lent|adj|desc||🐢|a slow train
species|espèce|n|nat|species||an endangered species
speech|discours|n|comm|||a long speech
traffic|circulation|n|ville||🚦|heavy traffic
tree|arbre|n|nat||🌳|a tall tree
wonderful|merveilleux|adj|desc|||a wonderful day
airport|aéroport|n|ville||🛫|at the airport
begin|commencer|v|act|||Let's begin.
bottom|fond/bas|n|espace|||at the bottom of the page
demand|demande/exiger|n|trav|||supply and demand
engine|moteur|n|ville|||the car engine
everybody|tout le monde|pron|pers|||Hello everybody!
famous|célèbre|adj|desc|||a famous singer
investment|investissement|n|trav|||a good investment
lie|mentir/mensonge|v|comm|||Don't lie!
partner|partenaire|n|pers|||my tennis partner
sad|triste|adj|sent||😢|Why are you sad?
solution|solution|n|pens|||Find a solution.
square|carré/place|n|coul||🟥|a square table
structure|structure|n|pens|||the structure of a text
traditional|traditionnel|adj|soc|||traditional food
twice|deux fois|adv|nb|||twice a week
wind|vent|n|nat||💨|a strong wind
worry|s'inquiéter|v|sent||😟|Don't worry!
brand|marque|n|trav|||a famous brand
bus|bus/autobus|n|ville|buses|🚌|I take the bus.
count|compter|v|nb|||Count to ten.
critical|critique|adj|pens|||a critical moment
digital|numérique|adj|comm|||a digital camera
fourth|quatrième|num|nb|||the fourth floor
fresh|frais|adj|nour|||fresh bread
lake|lac|n|nat|||a beautiful lake
mental|mental|adj|corps|||mental health
mostly|surtout/principalement|adv|mots|||mostly sunny
mouth|bouche|n|corps||👄|Open your mouth.
owner|propriétaire|n|trav|||the dog's owner
realize|se rendre compte (faux ami : pas « réaliser »)|v|pens|||I realized I was wrong.
remain|rester|v|act|||Please remain seated.
scale|échelle|n|nb|||on a scale of 1 to 10
score|score/note|n|loisir|||What's the score?
separate|séparé|adj|desc|||separate rooms
smart|intelligent/malin|adj|desc|||a smart girl
surface|surface|n|espace|||the surface of the sea
throw|lancer/jeter|v|act|||Throw the ball!
totally|totalement|adv|mots|||I totally agree.
wedding|mariage (cérémonie)|n|pers||💒|a wedding dress
benefit|avantage/bénéfice|n|pens|||the benefits of sport
budget|budget|n|trav|||a small budget
click|cliquer|v|comm||🖱️|Click here.
faith|foi|n|soc|||faith in God
fashion|mode|n|loisir||👗|fashion week
feature|caractéristique|n|desc|||a new feature
fund|fonds|n|trav|||a school fund
generation|génération|n|pers|||the young generation
hill|colline|n|nat|||at the top of the hill
metal|métal|n|nat|||a metal box
pull|tirer|v|act|||Pull the door.
push|pousser|v|act|||Push the button.
seat|siège/place|n|maison|||Take a seat.
target|cible/objectif|n|loisir||🎯|Hit the target.
village|village|n|ville||🏘️|a small village
agent|agent|n|trav|||a secret agent
animal|animal|n|anim||🐾|a wild animal
apply|postuler/appliquer|v|trav|||Apply for the job.
authority|autorité|n|soc|authorities||the local authorities
draw|dessiner|v|ecole||✏️|Draw a cat.
enter|entrer|v|act|||Enter the room.
foundation|fondation|n|soc|||a charity foundation
memory|mémoire/souvenir|n|pens|memories||a good memory
ring|bague/sonner|n|maison||💍|a gold ring
rise|monter/s'élever|v|act|||The sun rises in the east.
silver|argent (métal)|n|nat||🥈|a silver medal
soul|âme|n|pens|||body and soul
spread|répandre/étaler|v|act|||Spread the butter.
supply|approvisionnement/fournir|n|trav|supplies||water supply
waste|déchets/gaspiller|n|nat||🗑️|Don't waste water.
weird|bizarre|adj|desc|||That's weird.
adult|adulte|n|pers|||adults and children
artist|artiste|n|loisir||🧑‍🎨|a famous artist
grade|note/classe (niveau)|n|ecole|||a good grade
healthy|en bonne santé/sain|adj|corps|||healthy food
method|méthode|n|ecole|||a new method
Monday|lundi|n|temps|||on Monday
option|option/choix|n|pens|||Choose an option.
prison|prison|n|soc|||in prison
somebody|quelqu'un|pron|pers|||Somebody is knocking.
stone|pierre|n|nat|||a stone wall
strength|force|n|corps|||physical strength
wild|sauvage|adj|anim|||wild animals
window|fenêtre|n|maison||🪟|Open the window.
winner|gagnant|n|loisir|||And the winner is…
bag|sac|n|maison||🎒|my school bag
camp|camp/camper|n|loisir||⛺|a summer camp
correct|correct/corriger|adj|ecole|||the correct answer
dangerous|dangereux|adj|desc||⚠️|a dangerous road
extremely|extrêmement|adv|mots|||extremely cold
improve|améliorer|v|act|||Improve your English.
prevent|empêcher/prévenir|v|act|||prevent accidents
spirit|esprit|n|pens|||team spirit
television|télévision|n|comm|||on television
trouble|ennui(s)/problème|n|pens|||Are you in trouble?
advantage|avantage|n|pens|||a big advantage
cat|chat|n|anim||🐱|My cat is black.
decide|décider|v|pens|||I can't decide.
dinner|dîner|n|nour||🍲|Dinner is ready!
gift|cadeau|n|loisir|||a birthday gift
impossible|impossible|adj|desc|||Nothing is impossible.
influence|influence|n|soc|||a bad influence
produce|produire|v|trav|||France produces wine.
progress|progrès|n|ecole|||You made progress!
proud|fier|adj|sent|||I'm proud of you.
shut|fermer|v|act|||Shut the door.
wood|bois|n|nat||🪵|a table made of wood
birth|naissance|n|pers|||date of birth
bridge|pont|n|ville||🌉|London Bridge
copy|copier/copie|v|ecole|||Copy the sentence.
dear|cher (lettre)|adj|comm|||Dear Sam,
garden|jardin|n|maison||🌷|a beautiful garden
lucky|chanceux|adj|sent|||You're lucky!
patient|patient|n|corps|||The doctor sees a patient.
prove|prouver|v|pens|||Prove it!
rare|rare|adj|desc|||a rare bird
software|logiciel|n|comm|||computer software
alive|vivant|adj|pers|||The fish is still alive.
apple|pomme|n|nour||🍎|an apple a day
balance|équilibre|n|corps|||Keep your balance.
birthday|anniversaire|n|temps||🎂|Happy birthday!
boss|patron/chef|n|trav|||my boss
connection|connexion/lien|n|comm|||internet connection
dress|robe|n|loisir||👗|a red dress
horse|cheval|n|anim||🐴|I ride a horse.
magic|magie/magique|n|loisir||🪄|a magic trick
map|carte (géographique)/plan|n|espace||🗺️|Look at the map.
request|demande|n|comm|||a special request
wake|se réveiller|v|act|||Wake up!
beauty|beauté|n|desc|||Beauty and the Beast
billion|milliard|num|nb|||a billion people
busy|occupé|adj|trav|||I'm very busy.
conversation|conversation|n|comm|||a long conversation
corner|coin|n|espace|||at the corner of the street
develop|développer|v|act|||develop a project
driver|conducteur/chauffeur|n|ville|||a bus driver
farm|ferme|n|nat||🚜|animals on the farm
file|fichier/dossier|n|comm|||Save the file.
fix|réparer|v|act||🔧|Fix my bike, please.
fly|voler (dans les airs)|v|anim||🪰|Birds fly.
guide|guide|n|loisir|||a tour guide
raise|lever/élever|v|act|||Raise your hand.
suggest|suggérer|v|comm|||I suggest a game.
surprise|surprise|n|sent||🎉|What a surprise!
treat|traiter/friandise|v|act|||trick or treat
unique|unique|adj|desc|||a unique place
youth|jeunesse|n|pers|||a youth club
appreciate|apprécier|v|sent|||I appreciate your help.
dry|sec/sécher|adj|nat|||dry weather
edge|bord|n|espace|||the edge of the table
evil|mal/méchant|adj|desc|||an evil witch
excited|impatient/enthousiaste|adj|sent|||I'm so excited!
forever|pour toujours|adv|temps|||Friends forever!
iron|fer/repasser|n|nat|||an iron gate
lovely|charmant/adorable|adj|desc|||a lovely day
mad|fou/en colère|adj|sent|||Are you mad?
magazine|magazine|n|comm|||a comic magazine
religion|religion|n|soc|||freedom of religion
somewhere|quelque part|adv|espace|||somewhere in Paris
wine|vin|n|nour||🍷|red wine
arm|bras|n|corps||💪|my left arm
audience|public/spectateurs|n|loisir|||The audience clapped.
excellent|excellent|adj|desc|||Excellent work!
exist|exister|v|pens|||Do ghosts exist?
honest|honnête|adj|sent|||Be honest.
medicine|médicament/médecine|n|corps|||Take your medicine.
mention|mentionner|v|comm|||Don't mention it.
mountain|montagne|n|nat||⛰️|a high mountain
reduce|réduire|v|nb|||reduce waste
sport|sport|n|loisir||🏅|What's your favourite sport?
taste|goût/goûter|n|nour|||a sweet taste
tea|thé|n|nour||🍵|a cup of tea
victory|victoire|n|loisir|victories||a great victory
afternoon|après-midi|n|temps|||in the afternoon
clothes|vêtements|n|loisir||👕|new clothes
electric|électrique|adj|nat|||an electric car
emergency|urgence|n|corps|emergencies|🚑|In an emergency, call 112.
flat|appartement/plat|n|maison|||a small flat
hello|bonjour/salut|int|comm||👋|Hello, everybody!
ill|malade|adj|corps|||I'm ill today.
mail|courrier|n|comm||📬|Check your mail.
pair|paire|n|nb|||a pair of shoes
plane|avion|n|ville||🛩️|by plane
plenty|beaucoup (plenty of)|n|nb|||plenty of time
prince|prince|n|soc||🤴|the little prince
shape|forme|n|coul||🔷|What shape is it?
sky|ciel|n|nat|skies|🌤️|a blue sky
useful|utile|adj|desc|||a useful tool
valley|vallée|n|nat|||a green valley
accident|accident|n|ville||💥|a car accident
anywhere|n'importe où|adv|espace|||Sit anywhere.
bear|ours/supporter|n|anim||🐻|a brown bear
boat|bateau|n|ville||⛵|a sailing boat
cheap|bon marché/pas cher|adj|trav|||It's cheap.
climate|climat|n|nat|||climate change
discussion|discussion|n|comm|||a class discussion
duty|devoir/obligation|n|soc|duties||It's my duty.
hundred|cent|num|nb||💯|a hundred people
museum|musée|n|loisir||🏛️|the Louvre museum
path|chemin/sentier|n|nat|||a forest path
promise|promettre/promesse|v|comm|||I promise!
rain|pluie/pleuvoir|n|nat||🌧️|It's raining.
terrible|terrible/affreux|adj|desc|||terrible weather
tired|fatigué|adj|corps||🥱|I'm tired.
warm|chaud (agréablement)|adj|nat|||a warm coat
afraid|effrayé (avoir peur)|adj|sent|||I'm afraid of dogs.
border|frontière|n|espace|||the border between France and Spain
crowd|foule|n|pers|||a big crowd
enemy|ennemi|n|soc|enemies||the enemy
forest|forêt|n|nat||🌲|a dark forest
moon|lune|n|nat||🌕|a full moon
ocean|océan|n|nat|||the Atlantic Ocean
suit|costume/aller (à quelqu'un)|n|loisir|||a black suit
chair|chaise|n|maison|||Sit on the chair.
expensive|cher (prix)|adj|trav||💸|It's too expensive.
jump|sauter|v|act|||Jump!
suddenly|soudain|adv|temps|||Suddenly, the lights went out.
yellow|jaune|adj|coul||🟡|a yellow banana
ancient|antique/très ancien|adj|temps|||ancient Rome
communication|communication|n|comm|||communication skills
exercise|exercice|n|ecole|||Do exercise 3.
hero|héros|n|loisir|heroes|🦸|a super hero
joke|blague|n|comm|||Tell me a joke.
planet|planète|n|nat||🪐|the planet Mars
restaurant|restaurant|n|ville|||an Italian restaurant
shopping|courses/shopping|n|ville|||go shopping
soft|doux/mou|adj|desc|||a soft pillow
sugar|sucre|n|nour|||no sugar, please
transport|transport|n|ville|||public transport
lawyer|avocat (métier)|n|trav|||a famous lawyer
mistake|erreur/faute|n|ecole|||Everybody makes mistakes.
smoke|fumée/fumer|n|nat|||No smoking!
teach|enseigner|v|ecole|||She teaches English.
angry|en colère|adj|sent||😠|Don't be angry.
comfortable|confortable/à l'aise|adj|desc|||a comfortable bed
everywhere|partout|adv|espace|||I looked everywhere.
holiday|vacances/jour férié|n|loisir|||summer holidays
laugh|rire|v|sent||😆|Don't laugh!
leg|jambe|n|corps||🦵|I broke my leg.
lunch|déjeuner|n|nour||🥪|Lunch is at noon.
milk|lait|n|nour||🥛|a glass of milk
snow|neige|n|nat||☃️|I love snow.
storm|tempête/orage|n|nat||⛈️|a big storm
weak|faible|adj|desc|||I feel weak.
actor|acteur|n|loisir|||a famous actor
apartment|appartement|n|maison|||a big apartment
chapter|chapitre|n|ecole|||chapter one
cook|cuisiner/cuisinier|v|nour||👩‍🍳|I can cook pasta.
cute|mignon|adj|desc|||a cute puppy
equal|égal|adj|nb|||equal rights
kitchen|cuisine (pièce)|n|maison|||in the kitchen
quiet|calme/silencieux|adj|desc|||Be quiet!
task|tâche|n|trav|||a difficult task
twenty|vingt|num|nb|||twenty euros
argument|dispute/argument|n|comm|||They had an argument.
escape|s'échapper|v|act|||The bird escaped.
friendly|amical/sympathique|adj|sent|||a friendly dog
smile|sourire|n|sent||😃|a big smile
strange|étrange|adj|desc|||a strange noise
temperature|température|n|nat|||the temperature is low
thousand|mille|num|nb|||a thousand years
truck|camion|n|ville||🚚|a big truck
bird|oiseau|n|anim||🐦|a little bird
chicken|poulet/poule|n|anim||🐔|roast chicken
meat|viande|n|nour||🥩|I don't eat meat.
neck|cou|n|corps|||a long neck
novel|roman|n|ecole|||a novel by Dickens
shirt|chemise|n|loisir||👔|a white shirt
slowly|lentement|adv|desc|||Speak slowly, please.
Tuesday|mardi|n|temps|||on Tuesday
zero|zéro|num|nb||0️⃣|zero degrees
champion|champion|n|loisir|||the world champion
cream|crème|n|nour|||ice cream
giant|géant|n|desc|||a friendly giant
kingdom|royaume|n|soc|||the United Kingdom
mayor|maire|n|soc|||the mayor of London
orange|orange|adj|coul||🍊|an orange
Thursday|jeudi|n|temps|||on Thursday
tiny|minuscule|adj|desc|||a tiny insect
wave|vague/faire signe|n|nat||🌊|a big wave
breakfast|petit déjeuner|n|nour||🥞|What's for breakfast?
bright|lumineux/brillant|adj|desc|||a bright colour
customer|client|n|trav|||a happy customer
fail|échouer/rater|v|ecole|||I failed the test.
guilty|coupable|adj|soc|||He is guilty.
ticket|billet/ticket|n|loisir||🎟️|a train ticket
wing|aile|n|anim|||a bird's wing
newspaper|journal|n|comm||🗞️|I read the newspaper.
painting|peinture/tableau|n|loisir|||a famous painting
salt|sel|n|nour||🧂|Pass the salt.
scared|effrayé|adj|sent||😱|I'm scared.
bell|cloche/sonnette|n|maison||🔔|The bell rings.
careful|prudent/attentif|adj|desc|||Be careful!
cry|pleurer/crier|v|sent||😭|Don't cry.
danger|danger|n|desc|||Danger!
dollar|dollar|n|trav||💲|ten dollars
empty|vide|adj|desc|||an empty box
Wednesday|mercredi|n|temps|||on Wednesday
flag|drapeau|n|soc||🚩|the French flag
kiss|bisou/embrasser|n|sent||😘|Give me a kiss.
rent|loyer/louer|n|trav|||the rent
sentence|phrase/peine (judiciaire)|n|ecole|||Write a sentence.
bottle|bouteille|n|maison||🍼|a bottle of water
cheese|fromage|n|nour||🧀|French cheese
detail|détail|n|pens|||Give me more details.
fruit|fruit|n|nour||🍇|Eat more fruit.
item|article/objet|n|mots|||an item on the list
parent|parent|n|pers|||my parents
button|bouton|n|maison|||Press the button.
describe|décrire|v|ecole|||Describe your room.
tool|outil|n|trav||🛠️|a useful tool
victim|victime|n|soc|||a victim of the storm
circle|cercle|n|coul||⭕|Draw a circle.
dirty|sale|adj|maison|||dirty hands
error|erreur|n|ecole|||a spelling error
factory|usine|n|trav|factories||a car factory
joy|joie|n|sent|||tears of joy
noise|bruit|n|loisir|||Don't make noise!
rice|riz|n|nour||🍚|rice and chicken
roof|toit|n|maison|||on the roof
sight|vue|n|corps|||out of sight
sing|chanter|v|loisir||🎶|I sing in the choir.
weapon|arme|n|soc|||a dangerous weapon
bike|vélo|n|loisir||🚴|I go to school by bike.
cake|gâteau|n|nour||🍰|a chocolate cake
hat|chapeau|n|loisir||🎩|a black hat
height|taille/hauteur|n|nb|||your height
loud|fort (bruit)|adj|desc|||loud music
chest|poitrine/coffre|n|corps|||chest pain
pink|rose|adj|coul||🩷|a pink dress
tall|grand (taille)|adj|desc|||a tall boy
nose|nez|n|corps||👃|a red nose
plastic|plastique|n|nat|||a plastic bag
bread|pain|n|nour||🍞|a slice of bread
shoulder|épaule|n|corps|||my shoulder
wheel|roue|n|ville||🛞|a bike wheel
chocolate|chocolat|n|nour||🍫|hot chocolate
smell|odeur/sentir|n|corps|||a nice smell
finger|doigt|n|corps|||five fingers
guitar|guitare|n|loisir||🎸|I play the guitar.
pocket|poche|n|loisir|||in my pocket
bone|os|n|corps||🦴|a dog's bone
lesson|leçon/cours|n|ecole|||an English lesson
mirror|miroir|n|maison||🪞|Look in the mirror.
cloud|nuage|n|nat||☁️|a white cloud
egg|œuf|n|nour||🥚|two eggs
soldier|soldat|n|soc||💂|a brave soldier
compare|comparer|v|pens|||Compare the two pictures.
worker|travailleur/ouvrier|n|trav|||a hard worker
flower|fleur|n|nat||🌸|a red flower
skill|compétence/talent|n|trav|||new skills
marry|se marier/épouser|v|pers|||Will you marry me?
resource|ressource|n|nat|||natural resources
announce|annoncer|v|comm|||They announced the winner.
shoe|chaussure|n|loisir||👟|new shoes
publish|publier|v|comm|||publish a book
tooth|dent|n|corps|teeth|🦷|Brush your teeth.`;
  // Verbes irréguliers : base|prétérit|participe passé|traduction|1 = essentiel
  const EN_IRR = `be|was/were|been|être|1
have|had|had|avoir|1
do|did|done|faire|1
say|said|said|dire|1
go|went|gone|aller|1
get|got|got/gotten|obtenir/devenir|1
make|made|made|faire/fabriquer|1
know|knew|known|savoir/connaître|1
think|thought|thought|penser|1
take|took|taken|prendre|1
see|saw|seen|voir|1
come|came|come|venir|1
give|gave|given|donner|1
find|found|found|trouver|1
tell|told|told|dire/raconter|1
become|became|become|devenir|1
leave|left|left|partir/quitter|1
feel|felt|felt|sentir/ressentir|1
put|put|put|mettre|1
bring|brought|brought|apporter|1
begin|began|begun|commencer|1
keep|kept|kept|garder|1
hold|held|held|tenir|1
write|wrote|written|écrire|1
stand|stood|stood|être debout|1
hear|heard|heard|entendre|1
let|let|let|laisser|1
mean|meant|meant|signifier/vouloir dire|1
set|set|set|placer/fixer|1
meet|met|met|rencontrer|1
run|ran|run|courir|1
pay|paid|paid|payer|1
sit|sat|sat|s'asseoir|1
speak|spoke|spoken|parler|1
lie|lay|lain|être allongé|0
lead|led|led|mener|1
read|read|read|lire|1
grow|grew|grown|grandir/pousser|1
lose|lost|lost|perdre|1
fall|fell|fallen|tomber|1
send|sent|sent|envoyer|1
build|built|built|construire|1
understand|understood|understood|comprendre|1
draw|drew|drawn|dessiner|1
break|broke|broken|casser|1
spend|spent|spent|dépenser/passer (du temps)|1
cut|cut|cut|couper|1
rise|rose|risen|se lever/monter|0
drive|drove|driven|conduire|1
buy|bought|bought|acheter|1
wear|wore|worn|porter (un vêtement)|1
choose|chose|chosen|choisir|1
seek|sought|sought|chercher|0
throw|threw|thrown|lancer/jeter|1
catch|caught|caught|attraper|1
deal|dealt|dealt|traiter/distribuer|0
win|won|won|gagner|1
forget|forgot|forgotten|oublier|1
lay|laid|laid|poser/mettre la table|0
sell|sold|sold|vendre|1
fight|fought|fought|se battre|1
eat|ate|eaten|manger|1
teach|taught|taught|enseigner|1
sing|sang|sung|chanter|1
drink|drank|drunk|boire|1
sleep|slept|slept|dormir|1
swim|swam|swum|nager|1
fly|flew|flown|voler (dans les airs)|1
hide|hid|hidden|cacher|1
ride|rode|ridden|faire du (vélo, cheval)|1
shut|shut|shut|fermer|1
steal|stole|stolen|voler (dérober)|1
wake|woke|woken|se réveiller|1
hit|hit|hit|frapper|1
hurt|hurt|hurt|blesser/faire mal|1
cost|cost|cost|coûter|1
feed|fed|fed|nourrir|1
light|lit/lighted|lit/lighted|allumer|0
blow|blew|blown|souffler|1
bite|bit|bitten|mordre|0
shake|shook|shaken|secouer|0
shine|shone|shone|briller|0
shoot|shot|shot|tirer (une arme)/tourner (un film)|0
show|showed|shown/showed|montrer|1
dig|dug|dug|creuser|0
freeze|froze|frozen|geler|0
hang|hung|hung|accrocher/pendre|0
lend|lent|lent|prêter|1
ring|rang|rung|sonner|1
sink|sank|sunk|couler/sombrer|0
spread|spread|spread|répandre/étaler|0
stick|stuck|stuck|coller|0
strike|struck|struck|frapper|0
swear|swore|sworn|jurer|0
tear|tore|torn|déchirer|0
bet|bet|bet|parier|0
bend|bent|bent|plier/se pencher|0
bleed|bled|bled|saigner|0
breed|bred|bred|élever (des animaux)|0
burn|burnt/burned|burnt/burned|brûler|0
burst|burst|burst|éclater|0
creep|crept|crept|ramper|0
dream|dreamt/dreamed|dreamt/dreamed|rêver|1
flee|fled|fled|fuir|0
forbid|forbade|forbidden|interdire|0
forgive|forgave|forgiven|pardonner|0
kneel|knelt/kneeled|knelt/kneeled|s'agenouiller|0
lean|leant/leaned|leant/leaned|s'appuyer/se pencher|0
learn|learnt/learned|learnt/learned|apprendre|1
quit|quit|quit|quitter/arrêter|0
sew|sewed|sewn/sewed|coudre|0
shrink|shrank|shrunk|rétrécir|0
slide|slid|slid|glisser|0
smell|smelt/smelled|smelt/smelled|sentir (une odeur)|0
speed|sped/speeded|sped/speeded|aller vite|0
spell|spelt/spelled|spelt/spelled|épeler|0
spill|spilt/spilled|spilt/spilled|renverser (un liquide)|0
spin|spun|spun|tourner sur soi-même|0
spit|spat|spat|cracher|0
split|split|split|fendre/partager|0
spoil|spoilt/spoiled|spoilt/spoiled|gâcher|0
spring|sprang|sprung|bondir|0
sting|stung|stung|piquer (insecte)|0
stink|stank|stunk|puer|0
sweep|swept|swept|balayer|0
swing|swung|swung|se balancer|0
weep|wept|wept|pleurer|0
wind|wound|wound|enrouler/remonter (une montre)|0
arise|arose|arisen|survenir|0
awake|awoke|awoken|se réveiller|0
bear|bore|borne|supporter/porter|0
bind|bound|bound|lier/attacher|0
broadcast|broadcast|broadcast|diffuser|0
cast|cast|cast|jeter/distribuer (des rôles)|0
cling|clung|clung|s'accrocher|0
dive|dived/dove|dived|plonger|0
fling|flung|flung|lancer violemment|0
forecast|forecast|forecast|prévoir|0
foresee|foresaw|foreseen|prévoir|0
grind|ground|ground|moudre|0
leap|leapt/leaped|leapt/leaped|bondir|0
mislead|misled|misled|induire en erreur|0
mistake|mistook|mistaken|confondre|0
misunderstand|misunderstood|misunderstood|mal comprendre|0
mow|mowed|mown/mowed|tondre|0
overcome|overcame|overcome|surmonter|0
oversleep|overslept|overslept|ne pas se réveiller à temps|0
overtake|overtook|overtaken|dépasser/doubler|0
prove|proved|proven/proved|prouver|0
rewrite|rewrote|rewritten|réécrire|0
shed|shed|shed|perdre (ses feuilles)/verser (des larmes)|0
sow|sowed|sown/sowed|semer|0
stride|strode|stridden|marcher à grands pas|0
strive|strove|striven|s'efforcer|0
swell|swelled|swollen/swelled|gonfler|0
tread|trod|trodden|marcher sur|0
undertake|undertook|undertaken|entreprendre|0
upset|upset|upset|contrarier|0
weave|wove|woven|tisser|0
withdraw|withdrew|withdrawn|retirer|0
wring|wrung|wrung|tordre|0`;
  // Espagnol, italien, portugais, allemand : une notion par ligne
  // français|catégorie|thème|espagnol|genre|italien|genre|portugais|genre|allemand|genre|pluriel allemand|rangs de fréquence es|it|pt|de (wordfreq)
  const LV_TABLE = `être|v|act|ser/estar||essere||ser/estar||sein|||99999|44|99999|63
avoir|v|act|tener||avere||ter||haben|||115|168|60|50
faire|v|act|hacer||fare||fazer||machen|||63|72|64|101
aller|v|act|ir||andare||ir||gehen|||181|213|159|204
venir|v|act|venir||venire||vir||kommen|||1322|928|807|176
dire|v|comm|decir||dire||dizer||sagen|||128|126|192|188
pouvoir|v|act|poder||potere||poder||können|||165|525|255|81
vouloir|v|act|querer||volere||querer||wollen|||1547|3255|1010|177
devoir|v|act|deber||dovere||dever||müssen|||3100|2118|3053|150
savoir|v|pens|saber||sapere||saber||wissen|||251|387|212|257
voir|v|act|ver||vedere||ver||sehen|||81|185|94|182
donner|v|act|dar||dare||dar||geben|||257|341|158|223
prendre|v|act|tomar||prendere||tomar||nehmen|||431|396|602|314
parler|v|comm|hablar||parlare||falar||sprechen|||279|307|154|643
manger|v|nour|comer||mangiare||comer||essen|||694|917|743|392
boire|v|nour|beber||bere||beber||trinken|||3971|2108|1509|1478
dormir|v|act|dormir||dormire||dormir||schlafen|||1201|1589|902|1292
vivre|v|act|vivir||vivere||viver||leben|||455|513|568|129
habiter|v|maison|vivir||abitare||morar||wohnen|||455|11061|2947|1605
aimer|v|sent|amar||amare||amar||lieben|||4288|3605|2337|1149
penser|v|pens|pensar||pensare||pensar||denken|||441|496|423|491
croire|v|pens|creer||credere||acreditar||glauben|||853|1095|1193|649
trouver|v|act|encontrar||trovare||encontrar||finden|||503|347|451|222
chercher|v|act|buscar||cercare||procurar||suchen|||710|782|1432|564
travailler|v|trav|trabajar||lavorare||trabalhar||arbeiten|||509|680|566|339
jouer|v|loisir|jugar||giocare||jogar||spielen|||780|1037|908|332
écrire|v|ecole|escribir||scrivere||escrever||schreiben|||953|797|998|471
lire|v|ecole|leer||leggere||ler||lesen|||601|644|639|496
apprendre|v|ecole|aprender||imparare||aprender||lernen|||1017|1565|971|626
comprendre|v|pens|entender||capire||entender||verstehen|||839|430|747|580
connaître|v|pens|conocer||conoscere||conhecer||kennen|||632|932|700|722
ouvrir|v|act|abrir||aprire||abrir||öffnen|||1453|1618|1027|1993
fermer|v|act|cerrar||chiudere||fechar||schließen|||2059|1925|1966|99999
acheter|v|trav|comprar||comprare||comprar||kaufen|||809|1459|633|625
vendre|v|trav|vender||vendere||vender||verkaufen|||2046|2439|1899|1232
payer|v|trav|pagar||pagare||pagar||bezahlen|||887|1104|799|1455
attendre|v|act|esperar||aspettare||esperar||warten|||813|1488|881|836
appeler|v|comm|llamar||chiamare||chamar||rufen|||1238|1967|874|2497
demander|v|comm|preguntar||chiedere||perguntar||fragen|||2564|849|1889|303
répondre|v|comm|responder||rispondere||responder||antworten|||1904|1265|1497|1299
écouter|v|act|escuchar||ascoltare||ouvir||hören|||1078|1962|498|692
regarder|v|act|mirar||guardare||olhar||schauen|||1570|899|694|946
marcher|v|act|caminar||camminare||andar||gehen|||2371|3757|1148|204
courir|v|loisir|correr||correre||correr||laufen|||2145|2538|1592|754
partir|v|act|salir||partire||partir||abfahren|||356|770|291|24851
arriver|v|act|llegar||arrivare||chegar||ankommen|||333|779|382|5878
entrer|v|act|entrar||entrare||entrar||eintreten|||731|834|510|7425
sortir|v|act|salir||uscire||sair||hinausgehen|||356|911|283|20488
rester|v|act|quedarse||restare||ficar||bleiben|||2352|1996|166|366
mettre|v|act|poner||mettere||pôr||legen|||481|521|3211|1248
porter|v|act|llevar||portare||levar||tragen|||603|772|513|775
laisser|v|act|dejar||lasciare||deixar||lassen|||384|1005|301|157
aider|v|act|ayudar||aiutare||ajudar||helfen|||749|1133|375|559
commencer|v|act|empezar||cominciare||começar||beginnen|||838|2534|492|1708
finir|v|act|terminar||finire||terminar||beenden|||1149|1254|1820|3342
chanter|v|loisir|cantar||cantare||cantar||singen|||3023|3908|2209|2305
danser|v|loisir|bailar||ballare||dançar||tanzen|||2953|5143|2557|3265
nager|v|loisir|nadar||nuotare||nadar||schwimmen|||10157|12103|9503|3383
cuisiner|v|nour|cocinar||cucinare||cozinhar||kochen|||4760|4868|5157|2491
voyager|v|ville|viajar||viaggiare||viajar||reisen|||2049|3451|1988|1769
étudier|v|ecole|estudiar||studiare||estudar||studieren|||1276|1546|1834|4446
oublier|v|pens|olvidar||dimenticare||esquecer||vergessen|||2505|2498|1662|615
se souvenir|v|pens|recordar||ricordare||lembrar||erinnern|||1517|1512|1038|1495
perdre|v|act|perder||perdere||perder||verlieren|||845|712|695|1361
gagner|v|loisir|ganar||vincere||ganhar||gewinnen|||698|1691|777|845
envoyer|v|comm|enviar||mandare||enviar||schicken|||2385|2408|1765|1695
recevoir|v|act|recibir||ricevere||receber||bekommen|||1261|1910|911|327
changer|v|act|cambiar||cambiare||mudar||ändern|||658|734|611|1013
utiliser|v|act|usar||usare||usar||benutzen|||639|800|351|1789
montrer|v|act|mostrar||mostrare||mostrar||zeigen|||2113|3025|703|438
sentir|v|corps|sentir||sentire||sentir||fühlen|||1146|701|682|1276
rire|v|sent|reír||ridere||rir||lachen|||5764|1716|3215|1472
pleurer|v|sent|llorar||piangere||chorar||weinen|||2606|2841|2550|3845
tomber|v|act|caer||cadere||cair||fallen|||1617|2447|1510|956
monter|v|act|subir||salire||subir||steigen|||1692|2578|2244|2113
descendre|v|act|bajar||scendere||descer||hinuntergehen|||1999|2790|4610|99999
conduire|v|ville|conducir||guidare||conduzir||fahren|||3980|3011|4691|531
construire|v|act|construir||costruire||construir||bauen|||1588|1701|1590|1301
dessiner|v|ecole|dibujar||disegnare||desenhar||zeichnen|||8351|7591|5817|4299
compter|v|nb|contar||contare||contar||zählen|||1181|2994|731|1992
choisir|v|pens|elegir||scegliere||escolher||wählen|||1468|1290|1299|972
expliquer|v|ecole|explicar||spiegare||explicar||erklären|||1839|1795|1452|913
essayer|v|act|intentar||provare||tentar||versuchen|||1809|1125|650|777
mourir|v|pers|morir||morire||morrer||sterben|||1241|991|734|1322
naître|v|pers|nacer||nascere||nascer||geboren werden|||5398|4794|3989|1309
homme|n|pers|hombre|m|uomo|m|homem|m|Mann|m|Männer|209|253|242|168
femme|n|pers|mujer|f|donna|f|mulher|f|Frau|f|Frauen|212|284|195|200
enfant|n|pers|niño|m|bambino|m|criança|f|Kind|n|Kinder|680|758|588|448
garçon|n|pers|chico|m|ragazzo|m|menino|m|Junge|m|Jungen|1224|619|1425|409
fille|n|pers|chica|f|ragazza|f|menina|f|Mädchen|n|Mädchen|920|441|1004|524
père|n|pers|padre|m|padre|m|pai|m|Vater|m|Väter|355|338|235|526
mère|n|pers|madre|f|madre|f|mãe|f|Mutter|f|Mütter|281|407|167|460
frère|n|pers|hermano|m|fratello|m|irmão|m|Bruder|m|Brüder|661|764|557|813
sœur|n|pers|hermana|f|sorella|f|irmã|f|Schwester|f|Schwestern|1204|1347|929|1445
fils|n|pers|hijo|m|figlio|m|filho|m|Sohn|m|Söhne|319|394|240|513
grand-père|n|pers|abuelo|m|nonno|m|avô|m|Großvater|m|Großväter|2682|2838|3943|99999
grand-mère|n|pers|abuela|f|nonna|f|avó|f|Großmutter|f|Großmütter|2089|1869|3233|99999
famille|n|pers|familia|f|famiglia|f|família|f|Familie|f|Familien|233|254|219|335
ami|n|pers|amigo|m|amico|m|amigo|m|Freund|m|Freunde|351|541|376|660
gens|n|pers|gente|f|gente|f|gente|f|Leute|pl|-|92|202|220|210
personne|n|pers|persona|f|persona|f|pessoa|f|Person|f|Personen|213|247|230|435
bébé|n|pers|bebé|m|bebè|m|bebé|m|Baby|n|Babys|1703|27715|8688|1641
mari|n|pers|marido|m|marito|m|marido|m|Ehemann|m|Ehemänner|2111|1101|1186|4242
roi|n|soc|rey|m|re|m|rei|m|König|m|Könige|483|510|784|804
reine|n|soc|reina|f|regina|f|rainha|f|Königin|f|Königinnen|1413|1755|1215|2822
professeur|n|ecole|profesor|m|professore|m|professor|m|Lehrer|m|Lehrer|936|1681|579|1025
élève|n|ecole|alumno|m|alunno|m|aluno|m|Schüler|m|Schüler|5053|15780|4016|898
médecin|n|corps|médico|m|medico|m|médico|m|Arzt|m|Ärzte|1166|965|958|1162
maison|n|maison|casa|f|casa|f|casa|f|Haus|n|Häuser|133|120|91|337
chambre|n|maison|habitación|f|camera|f|quarto|m|Zimmer|n|Zimmer|1843|735|580|932
cuisine|n|maison|cocina|f|cucina|f|cozinha|f|Küche|f|Küchen|1658|1248|1728|1799
porte|n|maison|puerta|f|porta|f|porta|f|Tür|f|Türen|745|344|822|1081
fenêtre|n|maison|ventana|f|finestra|f|janela|f|Fenster|n|Fenster|2468|2397|2264|1115
table|n|maison|mesa|f|tavolo|m|mesa|f|Tisch|m|Tische|1047|2048|1353|1258
chaise|n|maison|silla|f|sedia|f|cadeira|f|Stuhl|m|Stühle|3070|4655|2805|4144
lit|n|maison|cama|f|letto|m|cama|f|Bett|n|Betten|1123|351|972|974
clé|n|maison|llave|f|chiave|f|chave|f|Schlüssel|m|Schlüssel|4339|1457|1318|3133
jardin|n|maison|jardín|m|giardino|m|jardim|m|Garten|m|Gärten|2340|2129|1483|1580
mur|n|maison|pared|f|muro|m|parede|f|Wand|f|Wände|2666|1829|2008|1779
toit|n|maison|techo|m|tetto|m|telhado|m|Dach|n|Dächer|2836|3046|7672|2222
livre|n|ecole|libro|m|libro|m|livro|m|Buch|n|Bücher|380|385|370|505
école|n|ecole|escuela|f|scuola|f|escola|f|Schule|f|Schulen|447|308|269|387
classe|n|ecole|clase|f|classe|f|turma|f|Klasse|f|Klassen|389|601|2440|590
cahier|n|ecole|cuaderno|m|quaderno|m|caderno|m|Heft|n|Hefte|9767|12727|6711|3726
stylo|n|ecole|bolígrafo|m|penna|f|caneta|f|Kugelschreiber|m|Kugelschreiber|28528|4796|6356|20192
crayon|n|ecole|lápiz|m|matita|f|lápis|m|Bleistift|m|Bleistifte|9827|10421|8465|16555
mot|n|ecole|palabra|f|parola|f|palavra|f|Wort|n|Wörter|546|479|646|517
phrase|n|ecole|frase|f|frase|f|frase|f|Satz|m|Sätze|1804|1738|2082|1009
question|n|ecole|pregunta|f|domanda|f|pergunta|f|Frage|f|Fragen|482|458|648|245
réponse|n|ecole|respuesta|f|risposta|f|resposta|f|Antwort|f|Antworten|586|589|752|762
langue|n|ecole|idioma|m|lingua|f|língua|f|Sprache|f|Sprachen|1568|520|527|727
histoire|n|loisir|historia|f|storia|f|história|f|Geschichte|f|Geschichten|169|164|180|312
lettre|n|comm|carta|f|lettera|f|carta|f|Brief|m|Briefe|862|916|1031|1643
journal|n|comm|periódico|m|giornale|m|jornal|m|Zeitung|f|Zeitungen|2030|1419|817|907
téléphone|n|comm|teléfono|m|telefono|m|telefone|m|Telefon|n|Telefone|1060|869|1249|1477
ordinateur|n|comm|ordenador|m|computer|m|computador|m|Computer|m|Computer|5401|1301|1319|1827
voiture|n|ville|coche|m|macchina|f|carro|m|Auto|n|Autos|1555|709|541|416
vélo|n|loisir|bicicleta|f|bicicletta|f|bicicleta|f|Fahrrad|n|Fahrräder|3886|5435|3359|2699
avion|n|ville|avión|m|aereo|m|avião|m|Flugzeug|n|Flugzeuge|1746|1724|2250|2806
bateau|n|ville|barco|m|barca|f|barco|m|Schiff|n|Schiffe|2532|3548|3726|1805
rue|n|ville|calle|f|strada|f|rua|f|Straße|f|Straßen|434|355|412|99999
ville|n|ville|ciudad|f|città|f|cidade|f|Stadt|f|Städte|158|150|122|201
village|n|ville|pueblo|m|paese|m|aldeia|f|Dorf|n|Dörfer|239|257|2288|1531
pays|n|espace|país|m|paese|m|país|m|Land|n|Länder|130|257|209|304
monde|n|espace|mundo|m|mondo|m|mundo|m|Welt|f|Welten|96|130|81|202
route|n|ville|carretera|f|strada|f|estrada|f|Straße|f|Straßen|2092|355|1181|99999
gare|n|ville|estación|f|stazione|f|estação|f|Bahnhof|m|Bahnhöfe|1332|1293|1105|1786
magasin|n|ville|tienda|f|negozio|m|loja|f|Geschäft|n|Geschäfte|1581|1747|1276|1717
marché|n|trav|mercado|m|mercato|m|mercado|m|Markt|m|Märkte|581|536|749|873
église|n|ville|iglesia|f|chiesa|f|igreja|f|Kirche|f|Kirchen|650|469|679|609
hôpital|n|corps|hospital|m|ospedale|m|hospital|m|Krankenhaus|n|Krankenhäuser|1006|1597|794|1504
pont|n|ville|puente|m|ponte|m|ponte|f|Brücke|f|Brücken|1686|1573|1847|2040
place|n|ville|plaza|f|piazza|f|praça|f|Platz|m|Plätze|636|616|1212|310
eau|n|nat|agua|f|acqua|f|água|f|Wasser|n|-|247|453|249|405
pain|n|nour|pan|m|pane|m|pão|m|Brot|n|Brote|1313|1943|1930|2570
lait|n|nour|leche|f|latte|m|leite|m|Milch|f|-|1569|1825|1699|2538
viande|n|nour|carne|f|carne|f|carne|f|Fleisch|n|-|1269|1408|1688|1830
poisson|n|anim|pez|m|pesce|m|peixe|m|Fisch|m|Fische|5015|2265|2329|3637
fromage|n|nour|queso|m|formaggio|m|queijo|m|Käse|m|Käse|2936|4539|3087|3737
œuf|n|nour|huevo|m|uovo|m|ovo|m|Ei|n|Eier|2656|5517|4396|3094
pomme|n|nour|manzana|f|mela|f|maçã|f|Apfel|m|Äpfel|5393|6692|7279|6598
fruit|n|nour|fruta|f|frutta|f|fruta|f|Obst|n|-|4889|3488|6396|4524
légume|n|nour|verdura|f|verdura|f|legume|m|Gemüse|n|-|18939|9812|99999|3719
sucre|n|nour|azúcar|m|zucchero|m|açúcar|m|Zucker|m|-|2851|3134|2544|3083
sel|n|nour|sal|f|sale|m|sal|m|Salz|n|-|2307|1289|3153|3751
café|n|nour|café|m|caffè|m|café|m|Kaffee|m|-|1326|1388|921|1216
thé|n|nour|té|m|tè|m|chá|m|Tee|m|-|4113|4590|2698|2909
vin|n|nour|vino|m|vino|m|vinho|m|Wein|m|Weine|968|1486|2157|1936
bière|n|nour|cerveza|f|birra|f|cerveja|f|Bier|n|Biere|2535|2492|2213|1268
soupe|n|nour|sopa|f|zuppa|f|sopa|f|Suppe|f|Suppen|5659|12185|4331|7205
riz|n|nour|arroz|m|riso|m|arroz|m|Reis|m|-|3288|2575|2974|5395
gâteau|n|nour|pastel|m|torta|f|bolo|m|Kuchen|m|Kuchen|6792|3447|2547|2717
chocolat|n|nour|chocolate|m|cioccolato|m|chocolate|m|Schokolade|f|Schokoladen|3153|3909|2549|4807
repas|n|nour|comida|f|pasto|m|refeição|f|Essen|n|-|595|5007|6440|392
dîner|n|nour|cena|f|cena|f|jantar|m|Abendessen|n|Abendessen|3093|1493|2043|5312
déjeuner|n|nour|almuerzo|m|pranzo|m|almoço|m|Mittagessen|n|Mittagessen|5263|1601|1823|5373
chien|n|anim|perro|m|cane|m|cão|m|Hund|m|Hunde|1108|1140|3050|1170
chat|n|anim|gato|m|gatto|m|gato|m|Katze|f|Katzen|2070|2715|2261|2644
oiseau|n|anim|pájaro|m|uccello|m|pássaro|m|Vogel|m|Vögel|7891|6742|8347|2918
cheval|n|anim|caballo|m|cavallo|m|cavalo|m|Pferd|n|Pferde|2319|1966|2979|3051
vache|n|anim|vaca|f|mucca|f|vaca|f|Kuh|f|Kühe|5433|11344|4666|6525
cochon|n|anim|cerdo|m|maiale|m|porco|m|Schwein|n|Schweine|5916|6201|5853|5734
mouton|n|anim|oveja|f|pecora|f|ovelha|f|Schaf|n|Schafe|12852|10621|14366|11684
souris|n|anim|ratón|m|topo|m|rato|m|Maus|f|Mäuse|8834|10493|5224|4613
lapin|n|anim|conejo|m|coniglio|m|coelho|m|Kaninchen|n|Kaninchen|8335|7571|3298|7906
lion|n|anim|león|m|leone|m|leão|m|Löwe|m|Löwen|1598|2763|1969|8709
ours|n|anim|oso|m|orso|m|urso|m|Bär|m|Bären|5630|7501|7066|6993
loup|n|anim|lobo|m|lupo|m|lobo|m|Wolf|m|Wölfe|4903|2767|4388|2263
serpent|n|anim|serpiente|f|serpente|m|cobra|f|Schlange|f|Schlangen|7767|8552|4114|5733
poule|n|anim|gallina|f|gallina|f|galinha|f|Huhn|n|Hühner|7984|11501|4989|10440
animal|n|anim|animal|m|animale|m|animal|m|Tier|n|Tiere|1825|2322|1685|2077
arbre|n|nat|árbol|m|albero|m|árvore|f|Baum|m|Bäume|2266|2735|2249|2002
fleur|n|nat|flor|f|fiore|m|flor|f|Blume|f|Blumen|2819|3407|2413|7845
forêt|n|nat|bosque|m|bosco|m|floresta|f|Wald|m|Wälder|2272|2985|1733|1328
mer|n|nat|mar|m|mare|m|mar|m|Meer|n|Meere|664|567|818|1624
montagne|n|nat|montaña|f|montagna|f|montanha|f|Berg|m|Berge|2392|2086|2879|2004
rivière|n|nat|río|m|fiume|m|rio|m|Fluss|m|Flüsse|688|1501|170|2940
lac|n|nat|lago|m|lago|m|lago|m|See|m|Seen|2773|2134|2940|1358
plage|n|nat|playa|f|spiaggia|f|praia|f|Strand|m|Strände|1637|2002|823|2979
île|n|nat|isla|f|isola|f|ilha|f|Insel|f|Inseln|928|1421|1001|1440
ciel|n|nat|cielo|m|cielo|m|céu|m|Himmel|m|Himmel|949|931|1152|1281
soleil|n|nat|sol|m|sole|m|sol|m|Sonne|f|Sonnen|706|702|754|1197
lune|n|nat|luna|f|luna|f|lua|f|Mond|m|Monde|1405|1709|1607|3591
étoile|n|nat|estrella|f|stella|f|estrela|f|Stern|m|Sterne|1885|2625|1963|2602
terre|n|nat|tierra|f|terra|f|terra|f|Erde|f|-|358|337|323|1060
pluie|n|nat|lluvia|f|pioggia|f|chuva|f|Regen|m|-|2109|2567|1551|1973
neige|n|nat|nieve|f|neve|f|neve|f|Schnee|m|-|3331|3101|3768|2902
vent|n|nat|viento|m|vento|m|vento|m|Wind|m|Winde|1915|1847|1942|1738
feu|n|nat|fuego|m|fuoco|m|fogo|m|Feuer|n|Feuer|841|765|928|1463
air|n|nat|aire|m|aria|f|ar|m|Luft|f|-|724|896|604|806
pierre|n|nat|piedra|f|pietra|f|pedra|f|Stein|m|Steine|1513|2173|1641|1849
bois|n|nat|madera|f|legno|m|madeira|f|Holz|n|Hölzer|1769|1936|1565|1911
nuage|n|nat|nube|f|nuvola|f|nuvem|f|Wolke|f|Wolken|6193|12698|6192|10543
temps (météo)|n|nat|tiempo|m|tempo|m|tempo|m|Wetter|n|-|75|99|84|1482
tête|n|corps|cabeza|f|testa|f|cabeça|f|Kopf|m|Köpfe|367|400|353|424
visage|n|corps|cara|f|faccia|f|cara|f|Gesicht|n|Gesichter|435|393|191|767
œil|n|corps|ojo|m|occhio|m|olho|m|Auge|n|Augen|1406|1309|1240|1266
oreille|n|corps|oreja|f|orecchio|m|orelha|f|Ohr|n|Ohren|7315|8084|7029|3594
nez|n|corps|nariz|f|naso|m|nariz|m|Nase|f|Nasen|4011|2607|3013|1967
bouche|n|corps|boca|f|bocca|f|boca|f|Mund|m|Münder|807|1025|726|1507
dent|n|corps|diente|m|dente|m|dente|m|Zahn|m|Zähne|9600|7584|5381|7395
main|n|corps|mano|f|mano|f|mão|f|Hand|f|Hände|334|314|442|422
bras|n|corps|brazo|m|braccio|m|braço|m|Arm|m|Arme|2479|2063|2118|1523
jambe|n|corps|pierna|f|gamba|f|perna|f|Bein|n|Beine|4624|3855|3083|3782
pied|n|corps|pie|m|piede|m|pé|m|Fuß|m|Füße|1011|2216|868|99999
cœur|n|corps|corazón|m|cuore|m|coração|m|Herz|n|Herzen|522|456|480|783
cheveux|n|corps|pelo|m|capelli|mp|cabelo|m|Haar|n|Haare|1317|1114|920|3240
corps|n|corps|cuerpo|m|corpo|m|corpo|m|Körper|m|Körper|361|431|355|850
dos|n|corps|espalda|f|schiena|f|costas|fp|Rücken|m|Rücken|1974|3530|1727|1386
doigt|n|corps|dedo|m|dito|m|dedo|m|Finger|m|Finger|2812|3076|2757|1829
sang|n|corps|sangre|f|sangue|m|sangue|m|Blut|n|-|857|822|1120|1572
santé|n|corps|salud|f|salute|f|saúde|f|Gesundheit|f|-|429|904|438|1757
jour|n|temps|día|m|giorno|m|dia|m|Tag|m|Tage|76|129|51|184
nuit|n|temps|noche|f|notte|f|noite|f|Nacht|f|Nächte|219|372|174|374
matin|n|temps|mañana|f|mattina|f|manhã|f|Morgen|m|Morgen|263|900|420|324
soir|n|temps|tarde|f|sera|f|noite|f|Abend|m|Abende|299|482|174|395
semaine|n|temps|semana|f|settimana|f|semana|f|Woche|f|Wochen|265|345|225|363
mois|n|temps|mes|m|mese|m|mês|m|Monat|m|Monate|395|425|435|875
année|n|temps|año|m|anno|m|ano|m|Jahr|n|Jahre|98|160|99|135
heure|n|temps|hora|f|ora|f|hora|f|Stunde|f|Stunden|280|93|227|713
minute|n|temps|minuto|m|minuto|m|minuto|m|Minute|f|Minuten|1772|1745|2095|1384
temps (durée)|n|temps|tiempo|m|tempo|m|tempo|m|Zeit|f|Zeiten|75|99|84|98
fois|n|temps|vez|f|volta|f|vez|f|Mal|n|Male|67|125|102|65
été|n|temps|verano|m|estate|f|verão|m|Sommer|m|Sommer|1016|1367|1013|712
hiver|n|temps|invierno|m|inverno|m|inverno|m|Winter|m|Winter|1930|2660|2263|1235
printemps|n|temps|primavera|f|primavera|f|primavera|f|Frühling|m|Frühlinge|2300|1788|3209|4326
automne|n|temps|otoño|m|autunno|m|outono|m|Herbst|m|Herbste|4170|4598|6196|1542
lundi|n|temps|lunes|m|lunedì|m|segunda-feira|f|Montag|m|Montage|1341|1981|339|1152
mardi|n|temps|martes|m|martedì|m|terça-feira|f|Dienstag|m|Dienstage|1893|3226|1580|1903
mercredi|n|temps|miércoles|m|mercoledì|m|quarta-feira|f|Mittwoch|m|Mittwoche|2027|3357|963|1726
jeudi|n|temps|jueves|m|giovedì|m|quinta-feira|f|Donnerstag|m|Donnerstage|1670|2757|1090|1859
vendredi|n|temps|viernes|m|venerdì|m|sexta-feira|f|Freitag|m|Freitage|1118|1548|786|1042
samedi|n|temps|sábado|m|sabato|m|sábado|m|Samstag|m|Samstage|1416|1318|870|1008
dimanche|n|temps|domingo|m|domenica|f|domingo|m|Sonntag|m|Sonntage|837|1065|879|834
anniversaire|n|temps|cumpleaños|m|compleanno|m|aniversário|m|Geburtstag|m|Geburtstage|1881|2337|992|1435
fête|n|loisir|fiesta|f|festa|f|festa|f|Fest|n|Feste|882|788|545|532
vacances|n|loisir|vacaciones|fp|vacanze|fp|férias|fp|Ferien|pl|-|1583|2631|1560|4961
jeu|n|loisir|juego|m|gioco|m|jogo|m|Spiel|n|Spiele|332|416|228|295
musique|n|loisir|música|f|musica|f|música|f|Musik|f|-|480|491|245|402
chanson|n|loisir|canción|f|canzone|f|canção|f|Lied|n|Lieder|750|953|2346|1592
film|n|loisir|película|f|film|m|filme|m|Film|m|Filme|571|295|306|493
sport|n|loisir|deporte|m|sport|m|desporto|m|Sport|m|-|1756|1085|6380|930
ballon|n|loisir|pelota|f|palla|f|bola|f|Ball|m|Bälle|3491|2773|1224|1900
argent|n|trav|dinero|m|soldi|m|dinheiro|m|Geld|n|-|268|389|262|227
travail|n|trav|trabajo|m|lavoro|m|trabalho|m|Arbeit|f|Arbeiten|116|114|128|240
prix|n|trav|precio|m|prezzo|m|preço|m|Preis|m|Preise|585|725|986|594
chose|n|mots|cosa|f|cosa|f|coisa|f|Sache|f|Sachen|229|58|105|485
nom|n|pers|nombre|m|nome|m|nome|m|Name|m|Namen|197|208|150|628
vie|n|pers|vida|f|vita|f|vida|f|Leben|n|Leben|82|101|85|129
mort|n|pers|muerte|f|morte|f|morte|f|Tod|m|-|297|291|275|599
amour|n|sent|amor|m|amore|m|amor|m|Liebe|f|-|308|402|268|300
guerre|n|soc|guerra|f|guerra|f|guerra|f|Krieg|m|Kriege|250|289|299|573
paix|n|soc|paz|f|pace|f|paz|f|Frieden|m|-|426|671|444|1714
loi|n|soc|ley|f|legge|f|lei|f|Gesetz|n|Gesetze|199|203|290|1045
idée|n|pens|idea|f|idea|f|ideia|f|Idee|f|Ideen|295|313|511|535
problème|n|pens|problema|m|problema|m|problema|m|Problem|n|Probleme|245|258|292|371
raison|n|pens|razón|f|ragione|f|razão|f|Grund|m|Gründe|348|368|783|368
vérité|n|pens|verdad|f|verità|f|verdade|f|Wahrheit|f|Wahrheiten|168|660|203|989
peur|n|sent|miedo|m|paura|f|medo|m|Angst|f|Ängste|478|495|371|568
couleur|n|coul|color|m|colore|m|cor|f|Farbe|f|Farben|751|876|1054|1578
côté|n|espace|lado|m|lato|m|lado|m|Seite|f|Seiten|234|818|194|294
partie|n|mots|parte|f|parte|f|parte|f|Teil|m|Teile|72|65|113|232
fin|n|temps|fin|m|fine|f|fim|m|Ende|n|Enden|217|153|222|193
début|n|temps|principio|m|inizio|m|início|m|Anfang|m|Anfänge|684|719|369|446
moment|n|temps|momento|m|momento|m|momento|m|Moment|m|Momente|156|183|201|638
chemin|n|espace|camino|m|cammino|m|caminho|m|Weg|m|Wege|420|2742|540|196
voix|n|corps|voz|f|voce|f|voz|f|Stimme|f|Stimmen|537|418|603|811
porte-monnaie|n|trav|monedero|m|portamonete|m|porta-moedas|m|Geldbeutel|m|Geldbeutel|23417|99999|3987|11819
vêtement|n|loisir|ropa|f|vestito|m|roupa|f|Kleidung|f|Kleidungen|939|2733|1361|2821
chaussure|n|loisir|zapato|m|scarpa|f|sapato|m|Schuh|m|Schuhe|10929|7801|7052|6321
robe|n|loisir|vestido|m|vestito|m|vestido|m|Kleid|n|Kleider|2311|2733|2594|3959
chemise|n|loisir|camisa|f|camicia|f|camisa|f|Hemd|n|Hemden|4962|5146|2120|6637
chapeau|n|loisir|sombrero|m|cappello|m|chapéu|m|Hut|m|Hüte|5878|4760|6485|3305
sac|n|maison|bolsa|f|borsa|f|saco|m|Tasche|f|Taschen|1958|2154|2154|2505
boîte|n|maison|caja|f|scatola|f|caixa|f|Schachtel|f|Schachteln|1295|4146|1197|17018
verre|n|maison|vaso|m|bicchiere|m|copo|m|Glas|n|Gläser|4116|4602|3180|2053
bouteille|n|maison|botella|f|bottiglia|f|garrafa|f|Flasche|f|Flaschen|3662|4098|4890|3170
image|n|loisir|imagen|f|immagine|f|imagem|f|Bild|n|Bilder|526|989|592|340
carte|n|espace|mapa|m|mappa|f|mapa|m|Karte|f|Karten|2024|2889|1841|1189
grand|adj|desc|grande||grande||grande||groß|||345|138|100|99999
petit|adj|desc|pequeño||piccolo||pequeno||klein|||703|522|719|983
bon|adj|desc|bueno||buono||bom||gut|||157|1138|96|87
mauvais|adj|desc|malo||cattivo||mau||schlecht|||816|2811|1924|639
beau|adj|desc|bonito||bello||bonito||schön|||1876|467|1316|275
nouveau|adj|desc|nuevo||nuovo||novo||neu|||137|151|133|375
vieux|adj|desc|viejo||vecchio||velho||alt|||827|824|917|585
jeune|adj|desc|joven||giovane||jovem||jung|||554|612|525|1686
long|adj|desc|largo||lungo||longo||lang|||398|357|470|393
court|adj|desc|corto||corto||curto||kurz|||1556|4527|2124|322
haut|adj|desc|alto||alto||alto||hoch|||404|540|507|441
chaud|adj|nat|caliente||caldo||quente||warm|||2185|1490|1574|2554
froid|adj|nat|frío||freddo||frio||kalt|||1718|1630|1420|2292
facile|adj|desc|fácil||facile||fácil||einfach|||476|629|455|107
difficile|adj|desc|difícil||difficile||difícil||schwierig|||471|457|404|1731
heureux|adj|sent|feliz||felice||feliz||glücklich|||649|695|398|1095
triste|adj|sent|triste||triste||triste||traurig|||1248|1651|1192|1933
fatigué|adj|corps|cansado||stanco||cansado||müde|||3974|4309|2696|2589
malade|adj|corps|enfermo||malato||doente||krank|||3105|4276|2306|1722
riche|adj|trav|rico||ricco||rico||reich|||965|1876|1712|1006
pauvre|adj|trav|pobre||povero||pobre||arm|||988|2139|1570|1523
fort|adj|desc|fuerte||forte||forte||stark|||475|420|454|444
rapide|adj|desc|rápido||veloce||rápido||schnell|||870|1582|801|282
lent|adj|desc|lento||lento||lento||langsam|||3413|4993|5295|740
plein|adj|desc|lleno||pieno||cheio||voll|||1309|919|1412|581
vide|adj|desc|vacío||vuoto||vazio||leer|||2742|2279|2796|2102
cher|adj|trav|caro||caro||caro||teuer|||3293|1491|2166|2253
propre|adj|maison|limpio||pulito||limpo||sauber|||3923|4648|4224|2839
sale|adj|maison|sucio||sporco||sujo||schmutzig|||5998|6605|4938|12314
vrai|adj|pens|verdadero||vero||verdadeiro||wahr|||1196|198|1254|1362
important|adj|desc|importante||importante||importante||wichtig|||261|322|308|437
possible|adj|desc|posible||possibile||possível||möglich|||336|274|391|344
gentil|adj|sent|amable||gentile||simpático||nett|||4039|2128|8653|1692
content|adj|sent|contento||contento||contente||froh|||3528|2590|5589|1372
seul|adj|pers|solo||solo||sozinho||allein|||73|43|1169|381
blanc|adj|coul|blanco||bianco||branco||weiß|||692|952|853|99999
noir|adj|coul|negro||nero||preto||schwarz|||679|843|1244|830
rouge|adj|coul|rojo||rosso||vermelho||rot|||1262|1052|1335|1007
bleu|adj|coul|azul||blu||azul||blau|||1268|1522|1125|1857
vert|adj|coul|verde||verde||verde||grün|||1197|1356|852|1501
jaune|adj|coul|amarillo||giallo||amarelo||gelb|||3742|2716|3165|2812
gris|adj|coul|gris||grigio||cinzento||grau|||3833|4631|14260|4498
un|num|nb|uno||uno||um||eins|||77|79|12|911
deux|num|nb|dos||due||dois||zwei|||57|68|108|113
trois|num|nb|tres||tre||três||drei|||152|165|164|170
quatre|num|nb|cuatro||quattro||quatro||vier|||317|375|345|319
cinq|num|nb|cinco||cinque||cinco||fünf|||388|487|365|432
six|num|nb|seis||sei||seis||sechs|||587|105|533|640
sept|num|nb|siete||sette||sete||sieben|||912|1016|848|900
huit|num|nb|ocho||otto||oito||acht|||1029|1259|1088|887
neuf|num|nb|nueve||nove||nove||neun|||1478|1939|1488|1625
dix|num|nb|diez||dieci||dez||zehn|||796|761|761|720
vingt|num|nb|veinte||venti||vinte||zwanzig|||2840|2053|2246|5113
cent|num|nb|cien||cento||cem||hundert|||2582|1409|3173|2435
mille|num|nb|mil||mille||mil||tausend|||371|968|258|2675
premier|num|nb|primero||primo||primeiro||erste|||313|139|139|244
oui|int|mots|sí||sì||sim||ja|||143|243|144|60
non|int|mots|no||no||não||nein|||9|103|11|274
merci|int|comm|gracias||grazie||obrigado||danke|||103|113|612|207
bonjour|int|comm|hola||ciao||olá||hallo|||424|413|1187|738
au revoir|int|comm|adiós||arrivederci||adeus||tschüss|||3017|13684|3515|7641
je|pron|mots|yo||io||eu||ich|||38|45|20|6
tu|pron|mots|tú||tu||tu||du|||302|128|238|38
il|pron|mots|él||lui||ele||er|||139|133|38|25
elle|pron|mots|ella||lei||ela||sie|||141|231|48|18
nous|pron|mots|nosotros||noi||nós||wir|||220|117|129|37
qui|pron|mots|quién||chi||quem||wer|||347|86|68|130
quoi|pron|mots|qué||cosa||que||was|||54|58|4|44
où|adv|mots|dónde||dove||onde||wo|||578|100|78|120
quand|adv|mots|cuándo||quando||quando||wann|||1589|52|44|582
comment|adv|mots|cómo||come||como||wie|||121|25|21|30
pourquoi|adv|mots|por qué||perché||porque||warum|||54|66|89|161
et|conj|mots|y||e||e||und|||6|2|5|3
ou|conj|mots|o||o||ou||oder|||28|36|36|42
mais|conj|mots|pero||ma||mas||aber|||26|22|25|31
avec|prep|mots|con||con||com||mit|||16|18|14|12
sans|prep|mots|sin||senza||sem||ohne|||41|89|69|108
pour|prep|mots|para||per||para||für|||18|10|10|16
dans|prep|espace|en||in||em||in|||5|7|7|4
sur|prep|espace|sobre||su||sobre||auf|||47|40|53|15
sous|prep|espace|bajo||sotto||sob||unter|||202|182|312|85
entre|prep|espace|entre||tra||entre||zwischen|||59|60|71|141
devant|prep|espace|delante de||davanti a||à frente de||vor|||1532|544|270|64
après|prep|temps|después de||dopo||depois de||nach|||90|76|76|35
avant|prep|temps|antes de||prima di||antes de||vor|||111|62|148|64
très|adv|mots|muy||molto||muito||sehr|||46|88|39|80
beaucoup|adv|nb|mucho||molto||muito||viel|||79|88|39|97
peu|adv|nb|poco||poco||pouco||wenig|||112|209|169|297
toujours|adv|temps|siempre||sempre||sempre||immer|||87|83|98|73
jamais|adv|temps|nunca||mai||nunca||nie|||108|90|109|194
souvent|adv|temps|a menudo||spesso||muitas vezes||oft|||1443|298|272|301
maintenant|adv|temps|ahora||adesso||agora||jetzt|||64|279|70|74
aujourd'hui|adv|temps|hoy||oggi||hoje||heute|||146|148|115|124
demain|adv|temps|mañana||domani||amanhã||morgen|||263|627|539|324
hier|adv|temps|ayer||ieri||ontem||gestern|||691|535|516|607
ici|adv|espace|aquí||qui||aqui||hier|||140|122|63|68
aussi|adv|mots|también||anche||também||auch|||48|32|43|21
bien|adv|desc|bien||bene||bem||gut|||58|112|54|87
mal|adv|desc|mal||male||mal||schlecht|||188|238|311|639
encore|adv|temps|todavía||ancora||ainda||noch|||350|87|62|36
déjà|adv|temps|ya||già||já||schon|||35|104|41|58
tout|pron|mots|todo||tutto||tudo||alles|||34|57|61|94
rien|pron|mots|nada||niente||nada||nichts|||69|204|92|126
quelque chose|pron|mots|algo||qualcosa||algo||etwas|||74|192|217|111
quelqu'un|pron|mots|alguien||qualcuno||alguém||jemand|||148|216|147|287
personne (aucun)|pron|mots|nadie||nessuno||ninguém||niemand|||171|223|199|483
chaque|det|nb|cada||ogni||cada||jeder|||89|91|141|216
autre|adj|mots|otro||altro||outro||ander|||101|111|138|26984
même|adj|mots|mismo||stesso||mesmo||gleich|||86|135|56|228
dernier|adj|temps|último||ultimo||último||letzte|||366|608|447|442
prochain|adj|temps|próximo||prossimo||próximo||nächste|||1169|809|601|710
ensemble|adv|mots|juntos||insieme||juntos||zusammen|||781|214|930|258
loin|adv|espace|lejos||lontano||longe||weit|||736|1173|680|346
près|adv|espace|cerca||vicino||perto||nah|||343|512|500|2339
gauche|n|espace|izquierda|f|sinistra|f|esquerda|f|links|||929|637|1017|676
droite|n|espace|derecha|f|destra|f|direita|f|rechts|||975|738|1154|698
nord|n|espace|norte|m|nord|m|norte|m|Norden|m|-|528|507|388|1884
sud|n|espace|sur|m|sud|m|sul|m|Süden|m|-|508|484|284|2252
est|n|espace|este|m|est|m|leste|m|Osten|m|-|31|1144|1040|1508
ouest|n|espace|oeste|m|ovest|m|oeste|m|Westen|m|-|2114|2954|1639|1604
salle de bain|n|maison|baño|m|bagno|m|casa de banho|f|Badezimmer|n|Badezimmer|1354|1297|1369|8471
lumière|n|nat|luz|f|luce|f|luz|f|Licht|n|Lichter|460|566|595|872
couteau|n|maison|cuchillo|m|coltello|m|faca|f|Messer|n|Messer|5927|5539|4882|2653
cuillère|n|maison|cuchara|f|cucchiaio|m|colher|f|Löffel|m|Löffel|12536|12227|6488|10273
fourchette|n|maison|tenedor|m|forchetta|f|garfo|m|Gabel|f|Gabeln|15200|17314|15526|13535
assiette|n|maison|plato|m|piatto|m|prato|m|Teller|m|Teller|3494|2610|3414|5986
fruit de mer|n|nour|marisco|m|frutto di mare|m|marisco|m|Meeresfrucht|f|Meeresfrüchte|32592|2401|99999|99999
banane|n|nour|plátano|m|banana|f|banana|f|Banane|f|Bananen|13083|9493|5801|13034
orange|n|nour|naranja|f|arancia|f|laranja|f|Orange|f|Orangen|4167|13443|3899|5267
tomate|n|nour|tomate|m|pomodoro|m|tomate|m|Tomate|f|Tomaten|6229|7780|10243|22036
pomme de terre|n|nour|patata|f|patata|f|batata|f|Kartoffel|f|Kartoffeln|16612|11359|5472|11403
beurre|n|nour|mantequilla|f|burro|m|manteiga|f|Butter|f|-|8960|5437|6877|4944
huile|n|nour|aceite|m|olio|m|óleo|m|Öl|n|Öle|2844|1941|2904|2925
faim|n|corps|hambre|f|fame|f|fome|f|Hunger|m|-|1101|1330|1036|2816
soif|n|corps|sed|f|sete|f|sede|f|Durst|m|-|5545|6489|1121|11160
docteur|n|corps|doctor|m|dottore|m|doutor|m|Doktor|m|Doktoren|1074|3217|2615|4671
ennemi|n|soc|enemigo|m|nemico|m|inimigo|m|Feind|m|Feinde|1837|1938|2568|3563
voisin|n|pers|vecino|m|vicino|m|vizinho|m|Nachbar|m|Nachbarn|2678|512|3350|5489
oncle|n|pers|tío|m|zio|m|tio|m|Onkel|m|Onkel|2218|2442|2199|4127
tante|n|pers|tía|f|zia|f|tia|f|Tante|f|Tanten|3647|4000|2389|5007
cousin|n|pers|primo|m|cugino|m|primo|m|Cousin|m|Cousins|3128|4331|2777|9302
parents|n|pers|padres|mp|genitori|mp|pais|mp|Eltern|pl|-|606|630|530|455
dieu|n|soc|dios|m|dio|m|deus|m|Gott|m|Götter|194|304|125|457
peuple|n|soc|pueblo|m|popolo|m|povo|m|Volk|n|Völker|239|649|424|1201
gouvernement|n|soc|gobierno|m|governo|m|governo|m|Regierung|f|Regierungen|129|262|233|499
président|n|soc|presidente|m|presidente|m|presidente|m|Präsident|m|Präsidenten|222|324|210|928
police|n|soc|policía|f|polizia|f|polícia|f|Polizei|f|-|427|538|349|352
armée|n|soc|ejército|m|esercito|m|exército|m|Armee|f|Armeen|673|1417|793|1524
soldat|n|soc|soldado|m|soldato|m|soldado|m|Soldat|m|Soldaten|3436|3733|3924|5288
histoire (passé)|n|ecole|historia|f|storia|f|história|f|Geschichte|f|-|169|164|180|312
art|n|loisir|arte|m|arte|f|arte|f|Kunst|f|Künste|630|610|673|723
fleuve|n|nat|río|m|fiume|m|rio|m|Strom|m|Ströme|688|1501|170|1699
océan|n|nat|océano|m|oceano|m|oceano|m|Ozean|m|Ozeane|4258|8516|3559|8396
champ|n|nat|campo|m|campo|m|campo|m|Feld|n|Felder|551|391|479|1952
ferme|n|nat|granja|f|fattoria|f|quinta|f|Bauernhof|m|Bauernhöfe|6293|7603|1090|10762
herbe|n|nat|hierba|f|erba|f|erva|f|Gras|n|Gräser|7155|3847|8438|4254
feuille|n|nat|hoja|f|foglia|f|folha|f|Blatt|n|Blätter|3551|8909|1918|3346
côte|n|nat|costa|f|costa|f|costa|f|Küste|f|Küsten|831|830|875|3960
ordinateur portable|n|comm|portátil|m|portatile|m|portátil|m|Laptop|m|Laptops|10523|7235|10027|5076
page|n|ecole|página|f|pagina|f|página|f|Seite|f|Seiten|624|697|696|294
exemple|n|ecole|ejemplo|m|esempio|m|exemplo|m|Beispiel|n|Beispiele|271|268|326|379
leçon|n|ecole|lección|f|lezione|f|lição|f|Lektion|f|Lektionen|4075|1780|3402|13577
exercice|n|ecole|ejercicio|m|esercizio|m|exercício|m|Übung|f|Übungen|1467|2544|2821|4563
erreur|n|ecole|error|m|errore|m|erro|m|Fehler|m|Fehler|902|1195|1198|735
nombre|n|nb|número|m|numero|m|número|m|Zahl|f|Zahlen|276|240|261|719
moitié|n|nb|mitad|f|metà|f|metade|f|Hälfte|f|Hälften|799|647|1005|893
groupe|n|pers|grupo|m|gruppo|m|grupo|m|Gruppe|f|Gruppen|207|246|186|466
équipe|n|loisir|equipo|m|squadra|f|equipa|f|Mannschaft|f|Mannschaften|249|607|1766|1003
voyage|n|loisir|viaje|m|viaggio|m|viagem|f|Reise|f|Reisen|666|661|806|1077
billet|n|loisir|billete|m|biglietto|m|bilhete|m|Fahrkarte|f|Fahrkarten|6608|2110|7078|21111
hôtel|n|ville|hotel|m|albergo|m|hotel|m|Hotel|n|Hotels|1369|4595|1230|1047
restaurant|n|ville|restaurante|m|ristorante|m|restaurante|m|Restaurant|n|Restaurants|2940|2043|2526|2449
café (lieu)|n|ville|bar|m|bar|m|café|m|Café|n|Cafés|2478|1359|921|4479
bureau|n|trav|oficina|f|ufficio|m|escritório|m|Büro|n|Büros|800|910|1632|1574
entreprise|n|trav|empresa|f|azienda|f|empresa|f|Firma|f|Firmen|422|930|405|842
banque|n|trav|banco|m|banca|f|banco|m|Bank|f|Banken|789|1271|811|1037
musée|n|loisir|museo|m|museo|m|museu|m|Museum|n|Museen|1856|1470|1810|1659
parc|n|ville|parque|m|parco|m|parque|m|Park|m|Parks|1243|1231|1044|1626
cinéma|n|loisir|cine|m|cinema|m|cinema|m|Kino|n|Kinos|950|1188|1100|1960
vague|n|nat|ola|f|onda|f|onda|f|Welle|f|Wellen|4798|1942|2047|4295
plante|n|nat|planta|f|pianta|f|planta|f|Pflanze|f|Pflanzen|1347|2842|3085|5496
insecte|n|anim|insecto|m|insetto|m|inseto|m|Insekt|n|Insekten|15087|15887|9029|31851
papillon|n|anim|mariposa|f|farfalla|f|borboleta|f|Schmetterling|m|Schmetterlinge|9469|11495|8548|12942
canard|n|anim|pato|m|anatra|f|pato|m|Ente|f|Enten|7876|20376|6303|10590
singe|n|anim|mono|m|scimmia|f|macaco|m|Affe|m|Affen|5625|8404|7278|11955
éléphant|n|anim|elefante|m|elefante|m|elefante|m|Elefant|m|Elefanten|9607|12426|9445|16306
grenouille|n|anim|rana|f|rana|f|rã|f|Frosch|m|Frösche|11452|13120|27864|10997
chambre à coucher|n|maison|dormitorio|m|camera da letto|f|quarto de dormir|m|Schlafzimmer|n|Schlafzimmer|7692|735|902|4907
froid (le)|n|nat|frío|m|freddo|m|frio|m|Kälte|f|-|1718|1630|1420|5947
chaleur|n|nat|calor|m|caldo|m|calor|m|Hitze|f|-|1488|1490|1827|3728
douleur|n|corps|dolor|m|dolore|m|dor|f|Schmerz|m|Schmerzen|925|1192|924|3466
rêve|n|pens|sueño|m|sogno|m|sonho|m|Traum|m|Träume|1059|1346|1047|1630
joie|n|sent|alegría|f|gioia|f|alegria|f|Freude|f|Freuden|2135|1977|1684|1143
colère|n|sent|ira|f|rabbia|f|raiva|f|Wut|f|-|3841|2615|1894|4156
chance|n|sent|suerte|f|fortuna|f|sorte|f|Glück|n|-|466|835|939|478
liberté|n|soc|libertad|f|libertà|f|liberdade|f|Freiheit|f|Freiheiten|515|645|909|1118
force|n|corps|fuerza|f|forza|f|força|f|Kraft|f|Kräfte|490|321|408|921
pouvoir (le)|n|soc|poder|m|potere|m|poder|m|Macht|f|Mächte|165|525|255|131
dire bonjour|v|comm|saludar||salutare||cumprimentar||grüßen|||9175|6023|14502|99999
nettoyer|v|maison|limpiar||pulire||limpar||putzen|||3556|5817|3472|7190
laver|v|maison|lavar||lavare||lavar||waschen|||6540|8216|3320|4821
se lever|v|act|levantarse||alzarsi||levantar-se||aufstehen|||7999|11239|2185|4469
se coucher|v|act|acostarse||coricarsi||deitar-se||schlafen gehen|||15478|99999|5161|1292
sauter|v|loisir|saltar||saltare||saltar||springen|||6345|4066|10568|4286
tirer|v|act|tirar||tirare||puxar||ziehen|||3508|4086|5859|760
pousser|v|act|empujar||spingere||empurrar||drücken|||14091|6125|12378|2871
toucher|v|corps|tocar||toccare||tocar||berühren|||2127|4396|1650|6482
tourner|v|act|girar||girare||virar||drehen|||9436|2826|2445|2423
préparer|v|act|preparar||preparare||preparar||vorbereiten|||3789|3291|2579|5526
visiter|v|loisir|visitar||visitare||visitar||besuchen|||2576|3133|1681|1790
inviter|v|loisir|invitar||invitare||convidar||einladen|||7848|8498|6495|7131
rencontrer|v|pers|encontrar||incontrare||encontrar||treffen|||503|2507|451|472
gagner (argent)|v|trav|ganar||guadagnare||ganhar||verdienen|||698|3490|777|1735
coûter|v|trav|costar||costare||custar||kosten|||10448|14883|7999|560
préférer|v|sent|preferir||preferire||preferir||vorziehen|||17986|12294|10548|19644
espérer|v|sent|esperar||sperare||esperar||hoffen|||813|3888|881|1797
répéter|v|ecole|repetir||ripetere||repetir||wiederholen|||4026|4382|3843|4379
traduire|v|ecole|traducir||tradurre||traduzir||übersetzen|||8575|5308|5772|8629
peindre|v|loisir|pintar||dipingere||pintar||malen|||6324|9709|5852|5709
fumer|v|corps|fumar||fumare||fumar||rauchen|||3996|5262|4629|3321
crier|v|comm|gritar||gridare||gritar||schreien|||4782|7748|3550|4808
cacher|v|act|esconder||nascondere||esconder||verstecken|||7976|4047|3123|4551
casser|v|act|romper||rompere||partir||brechen|||2304|3658|291|3859
hôte|n|pers|anfitrión|m|ospite|m|anfitrião|m|Gastgeber|m|Gastgeber|10073|3230|11537|6036
cadeau|n|loisir|regalo|m|regalo|m|presente|m|Geschenk|n|Geschenke|1867|2142|578|2326
boulangerie|n|ville|panadería|f|panetteria|f|padaria|f|Bäckerei|f|Bäckereien|14865|99999|11074|10387
bus|n|ville|autobús|m|autobus|m|autocarro|m|Bus|m|Busse|3884|3058|12966|1612
train|n|ville|tren|m|treno|m|comboio|m|Zug|m|Züge|1695|1650|6249|1054
glace (dessert)|n|nour|helado|m|gelato|m|gelado|m|Eis|n|-|4894|4981|7615|2130
jus|n|nour|zumo|m|succo|m|sumo|m|Saft|m|Säfte|16440|6248|9230|6819
petit déjeuner|n|nour|desayuno|m|colazione|f|pequeno-almoço|m|Frühstück|n|Frühstücke|3380|2283|1823|2578
salade|n|nour|ensalada|f|insalata|f|salada|f|Salat|m|Salate|8355|9218|7543|5848
poulet|n|nour|pollo|m|pollo|m|frango|m|Hähnchen|n|Hähnchen|3422|4911|3971|19831
carotte|n|nour|zanahoria|f|carota|f|cenoura|f|Karotte|f|Karotten|17264|19215|11778|38534
citron|n|nour|limón|m|limone|m|limão|m|Zitrone|f|Zitronen|5966|7340|6289|15714
fraise|n|nour|fresa|f|fragola|f|morango|m|Erdbeere|f|Erdbeeren|14811|18976|12247|37778
raisin|n|nour|uva|f|uva|f|uva|f|Traube|f|Trauben|10060|8428|9090|26465
poire|n|nour|pera|f|pera|f|pera|f|Birne|f|Birnen|13938|17656|18591|14448
pantalon|n|loisir|pantalón|m|pantaloni|mp|calças|fp|Hose|f|Hosen|8016|4644|6011|2953
manteau|n|loisir|abrigo|m|cappotto|m|casaco|m|Mantel|m|Mäntel|8187|11091|6482|6531
jupe|n|loisir|falda|f|gonna|f|saia|f|Rock|m|Röcke|8636|8628|2737|2203
lunettes|n|corps|gafas|fp|occhiali|mp|óculos|mp|Brille|f|Brillen|6766|4127|3514|4478
montre|n|temps|reloj|m|orologio|m|relógio|m|Uhr|f|Uhren|3427|4908|3623|195
tigre|n|anim|tigre|m|tigre|f|tigre|m|Tiger|m|Tiger|5555|10127|6220|6700
requin|n|anim|tiburón|m|squalo|m|tubarão|m|Hai|m|Haie|10554|13857|7817|13319
abeille|n|anim|abeja|f|ape|f|abelha|f|Biene|f|Bienen|16963|12588|10259|16283
araignée|n|anim|araña|f|ragno|m|aranha|f|Spinne|f|Spinnen|8450|10632|4426|13872
baleine|n|anim|ballena|f|balena|f|baleia|f|Wal|m|Wale|14483|13453|8973|18651
âne|n|anim|burro|m|asino|m|burro|m|Esel|m|Esel|9054|12988|5364|8318
chèvre|n|anim|cabra|f|capra|f|cabra|f|Ziege|f|Ziegen|9223|8015|11179|16790
renard|n|anim|zorro|m|volpe|f|raposa|f|Fuchs|m|Füchse|12048|9310|9062|4681
tortue|n|anim|tortuga|f|tartaruga|f|tartaruga|f|Schildkröte|f|Schildkröten|10208|13157|11516|19924
genou|n|corps|rodilla|f|ginocchio|m|joelho|m|Knie|n|Knie|7050|4982|6058|3580
ventre|n|corps|barriga|f|pancia|f|barriga|f|Bauch|m|Bäuche|13814|5090|3646|3410
cou|n|corps|cuello|m|collo|m|pescoço|m|Hals|m|Hälse|2064|2245|2885|2815
épaule|n|corps|hombro|m|spalla|f|ombro|m|Schulter|f|Schultern|4995|4391|5537|4140
marron|adj|coul|marrón||marrone||castanho||braun|||8005|6953|10444|2522
orange (couleur)|adj|coul|naranja||arancione||cor de laranja||orange|||4167|8143|3899|5267
intelligent|adj|desc|inteligente||intelligente||inteligente||klug|||1808|2760|2508|5701
drôle|adj|sent|divertido||divertente||engraçado||lustig|||2235|1928|1598|1221
méchant|adj|desc|malo||cattivo||mau||böse|||816|2811|1924|1529
sympathique|adj|sent|simpático||simpatico||simpático||sympathisch|||12027|4739|8653|8099
célèbre|adj|desc|famoso||famoso||famoso||berühmt|||2069|1818|1523|6481
dangereux|adj|desc|peligroso||pericoloso||perigoso||gefährlich|||2830|3030|3616|2094
calme|adj|desc|tranquilo||tranquillo||calmo||ruhig|||2128|2235|7227|1475
bruyant|adj|desc|ruidoso||rumoroso||barulhento||laut|||24202|25708|28709|495
doux|adj|desc|suave||morbido||macio||weich|||3728|13559|14835|6458
dur|adj|desc|duro||duro||duro||hart|||1330|2288|3055|1097
lourd|adj|desc|pesado||pesante||pesado||schwer|||4723|2776|3492|436
léger|adj|desc|ligero||leggero||leve||leicht|||6064|4040|1234|481`;
