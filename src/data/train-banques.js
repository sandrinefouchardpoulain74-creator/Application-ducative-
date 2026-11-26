  // ===== Banques de l'entraînement : autres matières (format compact, une entrée par ligne) =====

  // --- Latin : vocabulaire de base (énoncé|traduction|catégorie) ---
  const LA_WORDS = `sum, es, esse, fui|être|v
habeo, es, ere, habui, habitum|avoir|v
amo, as, are, avi, atum|aimer|v
video, es, ere, vidi, visum|voir|v
do, das, dare, dedi, datum|donner|v
facio, is, ere, feci, factum|faire|v
dico, is, ere, dixi, dictum|dire|v
venio, is, ire, veni, ventum|venir|v
capio, is, ere, cepi, captum|prendre|v
audio, is, ire, audivi, auditum|entendre/écouter|v
scribo, is, ere, scripsi, scriptum|écrire|v
lego, is, ere, legi, lectum|lire|v
puto, as, are, avi, atum|penser|v
timeo, es, ere, timui|craindre|v
possum, potes, posse, potui|pouvoir|v
volo, vis, velle, volui|vouloir|v
eo, is, ire, ii, itum|aller|v
mitto, is, ere, misi, missum|envoyer|v
pugno, as, are, avi, atum|combattre|v
laudo, as, are, avi, atum|louer (faire l'éloge)|v
voco, as, are, avi, atum|appeler|v
porto, as, are, avi, atum|porter|v
navigo, as, are, avi, atum|naviguer|v
specto, as, are, avi, atum|regarder|v
laboro, as, are, avi, atum|travailler|v
habito, as, are, avi, atum|habiter|v
rego, is, ere, rexi, rectum|diriger/gouverner|v
duco, is, ere, duxi, ductum|conduire|v
vinco, is, ere, vici, victum|vaincre|v
curro, is, ere, cucurri, cursum|courir|v
bibo, is, ere, bibi|boire|v
dormio, is, ire, ivi, itum|dormir|v
moneo, es, ere, monui, monitum|avertir|v
doceo, es, ere, docui, doctum|enseigner|v
rosa, ae, f.|rose|n
puella, ae, f.|jeune fille|n
aqua, ae, f.|eau|n
via, ae, f.|route/chemin|n
terra, ae, f.|terre|n
patria, ae, f.|patrie|n
insula, ae, f.|île|n
silva, ae, f.|forêt|n
fabula, ae, f.|histoire/fable|n
regina, ae, f.|reine|n
vita, ae, f.|vie|n
gloria, ae, f.|gloire|n
epistula, ae, f.|lettre|n
poeta, ae, m.|poète|n
nauta, ae, m.|marin|n
dea, ae, f.|déesse|n
filia, ae, f.|fille (enfant)|n
fortuna, ae, f.|fortune/chance|n
dominus, i, m.|maître|n
servus, i, m.|esclave|n
amicus, i, m.|ami|n
equus, i, m.|cheval|n
lupus, i, m.|loup|n
populus, i, m.|peuple|n
animus, i, m.|esprit/cœur|n
annus, i, m.|année|n
ludus, i, m.|jeu/école|n
murus, i, m.|mur|n
hortus, i, m.|jardin|n
oculus, i, m.|œil|n
filius, ii, m.|fils|n
deus, i, m.|dieu|n
puer, pueri, m.|enfant/garçon|n
vir, viri, m.|homme (mâle)|n
ager, agri, m.|champ|n
liber, libri, m.|livre|n
templum, i, n.|temple|n
bellum, i, n.|guerre|n
donum, i, n.|don/cadeau|n
verbum, i, n.|mot/parole|n
oppidum, i, n.|place forte/ville|n
forum, i, n.|forum/place publique|n
caelum, i, n.|ciel|n
periculum, i, n.|danger|n
regnum, i, n.|royaume|n
consilium, ii, n.|conseil/projet|n
rex, regis, m.|roi|n
consul, consulis, m.|consul|n
miles, militis, m.|soldat|n
pater, patris, m.|père|n
mater, matris, f.|mère|n
frater, fratris, m.|frère|n
soror, sororis, f.|sœur|n
homo, hominis, m.|homme/être humain|n
dux, ducis, m.|chef/général|n
lex, legis, f.|loi|n
vox, vocis, f.|voix|n
pax, pacis, f.|paix|n
labor, laboris, m.|travail/peine|n
amor, amoris, m.|amour|n
timor, timoris, m.|peur|n
virtus, virtutis, f.|courage/vertu|n
civis, civis, m.|citoyen|n
urbs, urbis, f.|ville (Rome)|n
mare, maris, n.|mer|n
mons, montis, m.|montagne|n
corpus, corporis, n.|corps|n
tempus, temporis, n.|temps|n
nomen, nominis, n.|nom|n
flumen, fluminis, n.|fleuve|n
caput, capitis, n.|tête|n
iter, itineris, n.|chemin/voyage|n
manus, us, f.|main/troupe|n
exercitus, us, m.|armée|n
senatus, us, m.|sénat|n
fructus, us, m.|fruit|n
domus, us, f.|maison|n
res, rei, f.|chose/affaire|n
dies, diei, m.|jour|n
spes, spei, f.|espoir|n
nox, noctis, f.|nuit|n
sol, solis, m.|soleil|n
ignis, ignis, m.|feu|n
mors, mortis, f.|mort|n
bonus, a, um|bon|adj
malus, a, um|mauvais/méchant|adj
magnus, a, um|grand|adj
parvus, a, um|petit|adj
multus, a, um|nombreux/beaucoup de|adj
novus, a, um|nouveau|adj
antiquus, a, um|ancien|adj
longus, a, um|long|adj
altus, a, um|haut/profond|adj
pulcher, chra, chrum|beau|adj
laetus, a, um|joyeux|adj
miser, misera, miserum|malheureux|adj
liber, libera, liberum|libre|adj
fortis, e|courageux/fort|adj
omnis, e|tout/chaque|adj
felix, felicis|heureux|adj
et|et|conj
sed|mais|conj
non|ne… pas|adv
cum|avec|prep
in|dans/sur|prep
ad|vers/à|prep
ex|hors de/de|prep
nunc|maintenant|adv
semper|toujours|adv
saepe|souvent|adv
numquam|jamais|adv
hic|ici|adv
ubi|où|adv
quis|qui ?|pron
unus|un|num
duo|deux|num
tres|trois|num
quattuor|quatre|num
quinque|cinq|num
decem|dix|num
centum|cent|num
mille|mille|num
femina, feminae, f.|femme|n
uxor, uxoris, f.|épouse|n
hostis, hostis, m.|ennemi (public)|n
navis, navis, f.|navire|n
hospes, hospitis, m.|hôte, étranger reçu|n
umbra, umbrae, f.|ombre|n
anima, animae, f.|souffle de vie, âme|n
avis, avis, f.|oiseau|n
arma, armorum, n. pl.|armes|n
gladius, gladii, m.|épée|n
castra, castrorum, n. pl.|camp militaire|n
victoria, victoriae, f.|victoire|n
ira, irae, f.|colère|n
cena, cenae, f.|dîner|n
porta, portae, f.|porte|n
mensa, mensae, f.|table|n
agricola, agricolae, m.|paysan, agriculteur|n
pecunia, pecuniae, f.|argent (monnaie)|n
sapientia, sapientiae, f.|sagesse|n
natura, naturae, f.|nature|n
mundus, mundi, m.|monde, univers|n
ars, artis, f.|art, technique|n
faber, fabri, m.|artisan|n
lingua, linguae, f.|langue|n
fides, fidei, f.|confiance, bonne foi|n
mos, moris, m.|coutume, usage|n
os, oris, n.|bouche|n
sanguis, sanguinis, m.|sang|n
canis, canis, m.|chien|n
arbor, arboris, f.|arbre|n
lux, lucis, f.|lumière|n
ventus, venti, m.|vent|n
unda, undae, f.|vague, onde|n
litus, litoris, n.|rivage|n
imperium, imperii, n.|pouvoir de commander, empire|n
imperator, imperatoris, m.|général en chef, empereur|n
senex, senis, m.|vieillard|n
liberi, liberorum, m. pl.|enfants (d'une famille)|n
loquor, loqueris, loqui, locutus sum|parler|v
sequor, sequeris, sequi, secutus sum|suivre|v
morior, moreris, mori, mortuus sum|mourir|v
nascor, nasceris, nasci, natus sum|naître|v
hortor, hortaris, hortari, hortatus sum|exhorter, encourager|v
utor, uteris, uti, usus sum|se servir de (+ abl.)|v
proficiscor, proficisceris, proficisci, profectus sum|partir|v
muto, as, are, avi, atum|changer, transformer|v
deleo, es, ere, delevi, deletum|détruire|v
disco, is, ere, didici|apprendre|v
quaero, is, ere, quaesivi, quaesitum|chercher, demander|v
pono, is, ere, posui, positum|poser, placer|v
relinquo, is, ere, reliqui, relictum|abandonner, laisser|v
cognosco, is, ere, cognovi, cognitum|connaître, reconnaître|v
servo, as, are, avi, atum|sauver, conserver|v
canto, as, are, avi, atum|chanter|v
ambulo, as, are, avi, atum|se promener|v
respondeo, es, ere, respondi, responsum|répondre|v
iubeo, es, ere, iussi, iussum|ordonner|v
credo, is, ere, credidi, creditum|croire|v
vivo, is, ere, vixi, victum|vivre|v
fugio, is, ere, fugi, fugitum|fuir|v
cado, is, ere, cecidi, casum|tomber|v
sacer, sacra, sacrum|sacré|adj
alienus, aliena, alienum|étranger, qui appartient à autrui|adj
sapiens, sapientis|sage|adj
humanus, humana, humanum|humain|adj
divinus, divina, divinum|divin|adj
mortalis, mortale|mortel|adj
immortalis, immortale|immortel|adj
clarus, clara, clarum|célèbre, illustre|adj
niger, nigra, nigrum|noir|adj
albus, alba, album|blanc|adj
iratus, irata, iratum|en colère|adj
iam|déjà|adv
diu|longtemps|adv
heri|hier|adv
cras|demain|adv
hodie|aujourd'hui|adv
nam|car|conj
quod|parce que|conj
per|à travers, par (+ acc.)|prep
sine|sans (+ abl.)|prep
post|après (+ acc.)|prep
ante|avant, devant (+ acc.)|prep
contra|contre (+ acc.)|prep
ego|je, moi|pron
tu|tu, toi|pron
nemo|personne (aucun homme)|pron
nihil|rien|pron
sex|six|num
septem|sept|num
octo|huit|num
novem|neuf|num
viginti|vingt|num`;

  // --- Latin : modèles de déclinaison (nominatif sg|vocatif|accusatif|génitif|datif|ablatif, puis pluriel) ---
  const LA_DECL = [
    { decl: "1re déclinaison", genre: "f", nom: "rosa", sens: "la rose", sg: "rosa rosa rosam rosae rosae rosa", pl: "rosae rosae rosas rosarum rosis rosis", aussi: [["puella", "puell"], ["silva", "silv"], ["insula", "insul"], ["via", "vi"], ["aqua", "aqu"], ["patria", "patri"], ["fabula", "fabul"], ["regina", "regin"], ["victoria", "victori"], ["porta", "port"]] },
    { decl: "2e déclinaison (masculin en -us)", genre: "m", nom: "dominus", sens: "le maître", sg: "dominus domine dominum domini domino domino", pl: "domini domini dominos dominorum dominis dominis", aussi: [["servus", "serv"], ["amicus", "amic"], ["equus", "equ"], ["lupus", "lup"], ["populus", "popul"], ["annus", "ann"], ["hortus", "hort"], ["murus", "mur"], ["oculus", "ocul"], ["ventus", "vent"]] },
    { decl: "2e déclinaison (neutre en -um)", genre: "n", nom: "templum", sens: "le temple", sg: "templum templum templum templi templo templo", pl: "templa templa templa templorum templis templis", aussi: [["bellum", "bell"], ["donum", "don"], ["verbum", "verb"], ["regnum", "regn"], ["oppidum", "oppid"], ["periculum", "pericul"], ["forum", "for"]] },
    { decl: "3e déclinaison (masculin-féminin)", genre: "m", nom: "consul", sens: "le consul", sg: "consul consul consulem consulis consuli consule", pl: "consules consules consules consulum consulibus consulibus", aussi: [["rex, regis", "reg"], ["miles, militis", "milit"], ["pater, patris", "patr"], ["soror, sororis", "soror"], ["mater, matris", "matr"], ["frater, fratris", "fratr"], ["homo, hominis", "homin"], ["dux, ducis", "duc"], ["lex, legis", "leg"], ["vox, vocis", "voc"], ["labor, laboris", "labor"]] },
    { decl: "3e déclinaison (neutre)", genre: "n", nom: "corpus", sens: "le corps", sg: "corpus corpus corpus corporis corpori corpore", pl: "corpora corpora corpora corporum corporibus corporibus", aussi: [["tempus, temporis", "tempor"], ["nomen, nominis", "nomin"], ["flumen, fluminis", "flumin"], ["caput, capitis", "capit"], ["litus, litoris", "litor"]] },
    { decl: "4e déclinaison", genre: "f", nom: "manus", sens: "la main", sg: "manus manus manum manus manui manu", pl: "manus manus manus manuum manibus manibus", aussi: [["exercitus", "exercit"], ["fructus", "fruct"]] },
    { decl: "5e déclinaison", genre: "f", nom: "res", sens: "la chose", sg: "res res rem rei rei re", pl: "res res res rerum rebus rebus", aussi: [["dies", "die"]] }
  ];
  const LA_CAS = ["nominatif", "vocatif", "accusatif", "génitif", "datif", "ablatif"];
  const LA_ROLE = { nominatif: "sujet ou attribut du sujet", vocatif: "personne à qui l'on s'adresse", accusatif: "complément d'objet direct", génitif: "complément du nom", datif: "complément d'attribution (à qui ?)", ablatif: "compléments circonstanciels (avec quoi ? par quoi ?)" };

  // --- Histoire : dates repères (année|événement|cycle 3 = 3, cycle 4 = 4, lycée = 5) ---
  const HI_DATES = `-753|Fondation légendaire de Rome|3
-52|Bataille d'Alésia : Vercingétorix se rend à Jules César|3
-44|Assassinat de Jules César|4
-27|Octave devient l'empereur Auguste|4
476|Fin de l'Empire romain d'Occident|3
622|L'Hégire : départ de Mahomet de La Mecque pour Médine|4
800|Charlemagne est couronné empereur à Rome|3
987|Hugues Capet devient roi des Francs|3
1066|Bataille d'Hastings : Guillaume le Conquérant conquiert l'Angleterre|4
1095|Le pape Urbain II appelle à la première croisade|4
1214|Victoire de Philippe Auguste à Bouvines|4
1337|Début de la guerre de Cent Ans|4
1429|Jeanne d'Arc délivre Orléans|3
1453|Prise de Constantinople par les Ottomans|4
1492|Christophe Colomb atteint l'Amérique|3
1515|Victoire de François Ier à Marignan|3
1517|Luther publie ses 95 thèses|4
1539|Ordonnance de Villers-Cotterêts : le français dans les actes officiels|4
1572|Massacre de la Saint-Barthélemy|4
1598|Henri IV signe l'édit de Nantes|3
1661|Début du règne personnel de Louis XIV|4
1685|Révocation de l'édit de Nantes|4
1715|Mort de Louis XIV|4
1776|Déclaration d'indépendance des États-Unis|4
1789|Prise de la Bastille (14 juillet)|3
1792|Proclamation de la Première République|3
1793|Exécution de Louis XVI|4
1804|Napoléon Ier est sacré empereur ; Code civil|3
1815|Défaite de Napoléon à Waterloo|3
1830|Révolution des Trois Glorieuses|4
1848|Abolition de l'esclavage et suffrage universel masculin|3
1870|Proclamation de la Troisième République|4
1882|Lois Ferry : école primaire obligatoire et laïque|3
1894|Début de l'affaire Dreyfus|4
1905|Loi de séparation des Églises et de l'État|4
1914|Début de la Première Guerre mondiale|3
1916|Bataille de Verdun|4
1917|Révolutions russes ; entrée en guerre des États-Unis|4
1918|Armistice du 11 novembre|3
1919|Traité de Versailles|4
1929|Krach de Wall Street|4
1933|Hitler devient chancelier en Allemagne|4
1936|Victoire du Front populaire|4
1939|Début de la Seconde Guerre mondiale|3
1940|Appel du 18 juin du général de Gaulle|3
1944|Débarquement en Normandie ; droit de vote des femmes en France|3
1945|Fin de la Seconde Guerre mondiale ; création de l'ONU|3
1949|Création de l'OTAN|5
1954|Défaite française à Diên Biên Phu|5
1957|Traité de Rome : naissance de la CEE|4
1958|Naissance de la Cinquième République|3
1961|Construction du mur de Berlin|4
1962|Indépendance de l'Algérie|4
1968|Mai 68|4
1969|Premiers pas sur la Lune|3
1975|Loi Veil sur l'interruption volontaire de grossesse|5
1981|Abolition de la peine de mort en France|4
1989|Chute du mur de Berlin|3
1991|Disparition de l'URSS|4
1992|Traité de Maastricht|4
2001|Attentats du 11 septembre aux États-Unis|4
2002|L'euro remplace le franc|3`;

  // --- Histoire : personnages (nom|qui est-ce ?|époque) ---
  const HI_PERS = `Vercingétorix|chef gaulois vaincu par César à Alésia|Antiquité
Jules César|général romain, conquérant de la Gaule|Antiquité
Auguste|premier empereur romain|Antiquité
Clovis|roi des Francs converti au christianisme|Moyen Âge
Charlemagne|roi des Francs couronné empereur en 800|Moyen Âge
Hugues Capet|premier roi de la dynastie capétienne|Moyen Âge
Louis IX (Saint Louis)|roi de France du XIIIe siècle, mort en croisade|Moyen Âge
Jeanne d'Arc|jeune femme qui délivre Orléans pendant la guerre de Cent Ans|Moyen Âge
Gutenberg|inventeur de l'imprimerie à caractères mobiles en Europe|Renaissance
Christophe Colomb|navigateur qui atteint l'Amérique en 1492|Renaissance
François Ier|roi de la Renaissance, vainqueur à Marignan|Renaissance
Léonard de Vinci|artiste et ingénieur italien, auteur de La Joconde|Renaissance
Martin Luther|moine allemand à l'origine de la Réforme protestante|Renaissance
Henri IV|roi qui signe l'édit de Nantes|Temps modernes
Louis XIV|le « Roi-Soleil », installé à Versailles|Temps modernes
Voltaire|philosophe des Lumières, auteur de Candide|XVIIIe siècle
Montesquieu|philosophe des Lumières, théoricien de la séparation des pouvoirs|XVIIIe siècle
Jean-Jacques Rousseau|philosophe, auteur Du contrat social|XVIIIe siècle
Olympe de Gouges|autrice de la Déclaration des droits de la femme et de la citoyenne|Révolution
Robespierre|révolutionnaire, figure de la Terreur|Révolution
Napoléon Bonaparte|général devenu empereur des Français en 1804|XIXe siècle
Toussaint Louverture|chef de la révolution de Saint-Domingue (Haïti)|Révolution
Victor Schœlcher|homme politique à l'origine de l'abolition de l'esclavage de 1848|XIXe siècle
Victor Hugo|écrivain, auteur des Misérables, opposant à Napoléon III|XIXe siècle
Louis Pasteur|savant, inventeur du vaccin contre la rage|XIXe siècle
Jules Ferry|ministre qui rend l'école primaire gratuite, obligatoire et laïque|XIXe siècle
Alfred Dreyfus|officier juif accusé à tort de trahison|XIXe siècle
Jean Jaurès|socialiste pacifiste assassiné en 1914|XXe siècle
Marie Curie|physicienne et chimiste, deux fois prix Nobel|XXe siècle
Georges Clemenceau|chef du gouvernement à la fin de la Première Guerre mondiale, « le Tigre »|XXe siècle
Léon Blum|chef du gouvernement du Front populaire|XXe siècle
Charles de Gaulle|chef de la France libre, fondateur de la Cinquième République|XXe siècle
Jean Moulin|résistant qui unifie la Résistance intérieure|XXe siècle
Winston Churchill|Premier ministre britannique pendant la Seconde Guerre mondiale|XXe siècle
Gandhi|leader de l'indépendance de l'Inde par la non-violence|XXe siècle
Martin Luther King|militant pour les droits civiques des Noirs aux États-Unis|XXe siècle
Simone Veil|ministre de la Santé, rescapée d'Auschwitz, loi de 1975|XXe siècle
Nelson Mandela|militant contre l'apartheid, président de l'Afrique du Sud|XXe siècle
Neil Armstrong|premier homme à marcher sur la Lune|XXe siècle`;

  // --- Géographie : pays|capitale|drapeau|continent (variantes acceptées séparées par /) ---
  const GEO_PAYS = `France|Paris|🇫🇷|Europe
Allemagne|Berlin|🇩🇪|Europe
Espagne|Madrid|🇪🇸|Europe
Italie|Rome|🇮🇹|Europe
Portugal|Lisbonne|🇵🇹|Europe
Royaume-Uni|Londres|🇬🇧|Europe
Irlande|Dublin|🇮🇪|Europe
Belgique|Bruxelles|🇧🇪|Europe
Pays-Bas|Amsterdam|🇳🇱|Europe
Luxembourg|Luxembourg|🇱🇺|Europe
Suisse|Berne|🇨🇭|Europe
Autriche|Vienne|🇦🇹|Europe
Pologne|Varsovie|🇵🇱|Europe
Tchéquie|Prague|🇨🇿|Europe
Slovaquie|Bratislava|🇸🇰|Europe
Hongrie|Budapest|🇭🇺|Europe
Roumanie|Bucarest|🇷🇴|Europe
Bulgarie|Sofia|🇧🇬|Europe
Grèce|Athènes|🇬🇷|Europe
Croatie|Zagreb|🇭🇷|Europe
Slovénie|Ljubljana|🇸🇮|Europe
Serbie|Belgrade|🇷🇸|Europe
Danemark|Copenhague|🇩🇰|Europe
Suède|Stockholm|🇸🇪|Europe
Norvège|Oslo|🇳🇴|Europe
Finlande|Helsinki|🇫🇮|Europe
Islande|Reykjavik|🇮🇸|Europe
Estonie|Tallinn|🇪🇪|Europe
Lettonie|Riga|🇱🇻|Europe
Lituanie|Vilnius|🇱🇹|Europe
Ukraine|Kiev/Kyiv|🇺🇦|Europe
Russie|Moscou|🇷🇺|Europe
Turquie|Ankara|🇹🇷|Asie
Malte|La Valette|🇲🇹|Europe
Chypre|Nicosie|🇨🇾|Europe
Maroc|Rabat|🇲🇦|Afrique
Algérie|Alger|🇩🇿|Afrique
Tunisie|Tunis|🇹🇳|Afrique
Égypte|Le Caire|🇪🇬|Afrique
Sénégal|Dakar|🇸🇳|Afrique
Mali|Bamako|🇲🇱|Afrique
Nigeria|Abuja|🇳🇬|Afrique
Kenya|Nairobi|🇰🇪|Afrique
Éthiopie|Addis-Abeba|🇪🇹|Afrique
Cameroun|Yaoundé|🇨🇲|Afrique
Madagascar|Antananarivo|🇲🇬|Afrique
République démocratique du Congo|Kinshasa|🇨🇩|Afrique
Ghana|Accra|🇬🇭|Afrique
Niger|Niamey|🇳🇪|Afrique
Burkina Faso|Ouagadougou|🇧🇫|Afrique
Tchad|N'Djaména|🇹🇩|Afrique
Mauritanie|Nouakchott|🇲🇷|Afrique
Gabon|Libreville|🇬🇦|Afrique
Guinée|Conakry|🇬🇳|Afrique
Togo|Lomé|🇹🇬|Afrique
Rwanda|Kigali|🇷🇼|Afrique
États-Unis|Washington|🇺🇸|Amérique
Canada|Ottawa|🇨🇦|Amérique
Mexique|Mexico|🇲🇽|Amérique
Brésil|Brasilia|🇧🇷|Amérique
Argentine|Buenos Aires|🇦🇷|Amérique
Chili|Santiago|🇨🇱|Amérique
Pérou|Lima|🇵🇪|Amérique
Colombie|Bogota|🇨🇴|Amérique
Venezuela|Caracas|🇻🇪|Amérique
Cuba|La Havane|🇨🇺|Amérique
Haïti|Port-au-Prince|🇭🇹|Amérique
Équateur|Quito|🇪🇨|Amérique
Uruguay|Montevideo|🇺🇾|Amérique
Jamaïque|Kingston|🇯🇲|Amérique
Chine|Pékin|🇨🇳|Asie
Japon|Tokyo|🇯🇵|Asie
Inde|New Delhi|🇮🇳|Asie
Corée du Sud|Séoul|🇰🇷|Asie
Viêt Nam|Hanoï|🇻🇳|Asie
Thaïlande|Bangkok|🇹🇭|Asie
Philippines|Manille|🇵🇭|Asie
Pakistan|Islamabad|🇵🇰|Asie
Iran|Téhéran|🇮🇷|Asie
Irak|Bagdad|🇮🇶|Asie
Arabie saoudite|Riyad|🇸🇦|Asie
Liban|Beyrouth|🇱🇧|Asie
Syrie|Damas|🇸🇾|Asie
Jordanie|Amman|🇯🇴|Asie
Qatar|Doha|🇶🇦|Asie
Afghanistan|Kaboul|🇦🇫|Asie
Népal|Katmandou|🇳🇵|Asie
Mongolie|Oulan-Bator|🇲🇳|Asie
Cambodge|Phnom Penh|🇰🇭|Asie
Laos|Vientiane|🇱🇦|Asie
Malaisie|Kuala Lumpur|🇲🇾|Asie
Bangladesh|Dacca|🇧🇩|Asie
Australie|Canberra|🇦🇺|Océanie
Nouvelle-Zélande|Wellington|🇳🇿|Océanie`;

  // --- Géographie : fleuves (fleuve|où coule-t-il ?|se jette dans) ---
  const GEO_FLEUVES = `Loire|France (plus long fleuve de France)|l'océan Atlantique
Seine|France (passe à Paris)|la Manche
Rhône|Suisse et France (passe à Lyon)|la mer Méditerranée
Garonne|Espagne et France (passe à Toulouse et Bordeaux)|l'océan Atlantique (estuaire de la Gironde)
Rhin|Suisse, Allemagne, France, Pays-Bas…|la mer du Nord
Danube|Allemagne, Autriche, Hongrie, Roumanie…|la mer Noire
Tamise|Royaume-Uni (passe à Londres)|la mer du Nord
Tage|Espagne et Portugal (passe à Lisbonne)|l'océan Atlantique
Pô|Italie|la mer Adriatique
Volga|Russie (plus long fleuve d'Europe)|la mer Caspienne
Nil|Afrique (passe au Caire)|la mer Méditerranée
Congo|Afrique centrale|l'océan Atlantique
Niger|Afrique de l'Ouest|le golfe de Guinée
Zambèze|Afrique australe (chutes Victoria)|l'océan Indien
Amazone|Amérique du Sud (Brésil)|l'océan Atlantique
Mississippi|États-Unis|le golfe du Mexique
Saint-Laurent|Canada (passe à Montréal et Québec)|l'océan Atlantique
Yangzi Jiang|Chine (plus long fleuve d'Asie)|la mer de Chine orientale
Gange|Inde et Bangladesh|le golfe du Bengale
Mékong|Asie du Sud-Est|la mer de Chine méridionale
Indus|Pakistan|la mer d'Arabie`;

  // --- Sciences : terme|définition|matière (svt, pc)|cycle (3, 4, 5 = lycée) ---
  const SCI_VOCAB = `cellule|unité de base de tout être vivant|svt|3
ADN|molécule qui porte l'information génétique|svt|4
gène|portion d'ADN qui détermine un caractère héréditaire|svt|4
chromosome|structure formée d'ADN, bien visible lors de la division cellulaire|svt|4
allèle|version d'un gène|svt|4
mutation|modification de la séquence de l'ADN|svt|4
photosynthèse|fabrication de matière organique par les végétaux chlorophylliens grâce à la lumière|svt|3
respiration|absorption de dioxygène et rejet de dioxyde de carbone|svt|3
digestion|transformation des aliments en nutriments|svt|4
nutriment|petite molécule issue de la digestion qui passe dans le sang|svt|4
écosystème|milieu de vie et ensemble des êtres vivants qui l'habitent|svt|3
chaîne alimentaire|suite d'êtres vivants dans laquelle chacun mange le précédent|svt|3
producteur primaire|être vivant chlorophyllien qui fabrique sa matière à partir de matière minérale|svt|3
espèce|ensemble d'individus qui peuvent se reproduire entre eux et avoir une descendance fertile|svt|3
biodiversité|diversité du vivant : écosystèmes, espèces et gènes|svt|4
évolution|transformation des espèces au fil des générations|svt|4
sélection naturelle|survie et reproduction plus grandes des individus les mieux adaptés à leur milieu|svt|4
fossile|reste ou trace d'un être vivant conservé dans une roche|svt|3
neurone|cellule nerveuse qui transmet le message nerveux|svt|4
anticorps|protéine fabriquée par les lymphocytes B qui neutralise un antigène|svt|4
antigène|molécule reconnue comme étrangère par le système immunitaire|svt|4
vaccin|préparation qui permet au corps de développer une mémoire immunitaire|svt|4
micro-organisme|être vivant visible seulement au microscope|svt|3
puberté|période où le corps se transforme et devient capable de se reproduire|svt|3
fécondation|fusion d'un ovule et d'un spermatozoïde|svt|4
gamète|cellule reproductrice (ovule ou spermatozoïde)|svt|4
plaque tectonique|morceau rigide de lithosphère qui se déplace|svt|4
séisme|tremblement de terre dû à une rupture brutale des roches en profondeur|svt|4
magma|roche fondue en profondeur|svt|4
érosion|usure des roches par l'eau, le vent ou la glace|svt|3
artère|vaisseau qui transporte le sang du cœur vers les organes|svt|4
veine|vaisseau qui ramène le sang des organes vers le cœur|svt|4
mitose|division cellulaire qui donne deux cellules identiques|svt|5
méiose|division cellulaire qui produit les gamètes|svt|5
atome|constituant de la matière formé d'un noyau et d'électrons|pc|4
molécule|assemblage d'atomes liés entre eux|pc|4
ion|atome ou groupe d'atomes qui a gagné ou perdu des électrons|pc|4
électron|particule de charge négative située autour du noyau|pc|4
proton|particule de charge positive du noyau|pc|4
neutron|particule du noyau qui ne porte pas de charge électrique|pc|5
masse volumique|masse d'une unité de volume d'une substance (ρ = m / V)|pc|4
fusion|passage de l'état solide à l'état liquide|pc|3
solidification|passage de l'état liquide à l'état solide|pc|3
vaporisation|passage de l'état liquide à l'état gazeux|pc|3
liquéfaction|passage de l'état gazeux à l'état liquide|pc|3
sublimation|passage direct de l'état solide à l'état gazeux|pc|4
mélange homogène|mélange dont on ne distingue pas les constituants à l'œil nu|pc|3
soluté|espèce chimique dissoute dans un solvant|pc|4
solvant|liquide dans lequel on dissout un soluté|pc|4
pH|grandeur qui indique si une solution est acide, neutre ou basique|pc|4
réactif|espèce chimique consommée lors d'une transformation chimique|pc|4
tension électrique|grandeur mesurée en volts avec un voltmètre branché en dérivation|pc|4
intensité électrique|grandeur mesurée en ampères avec un ampèremètre branché en série|pc|4
résistance électrique|grandeur mesurée en ohms ; loi d'Ohm U = R × I|pc|4
puissance électrique|grandeur mesurée en watts ; P = U × I|pc|4
énergie|grandeur mesurée en joules ; E = P × t|pc|4
vitesse|distance parcourue divisée par la durée du parcours (v = d / t)|pc|4
force|action mécanique mesurée en newtons|pc|4
poids|force d'attraction exercée par la Terre sur un objet (P = m × g)|pc|4
masse|quantité de matière d'un objet, mesurée en kilogrammes|pc|3
année-lumière|distance parcourue par la lumière dans le vide en une année|pc|4
son|vibration qui se propage dans un milieu matériel, jamais dans le vide|pc|4
fréquence|nombre de périodes par seconde, mesurée en hertz|pc|4
mole|unité de quantité de matière|pc|5
conducteur électrique|matériau qui laisse passer le courant électrique|pc|3
isolant électrique|matériau qui ne laisse pas passer le courant électrique|pc|3`;

  // --- Philosophie : citation|auteur|œuvre ---
  const PHI_CIT = `Je pense, donc je suis.|Descartes|Discours de la méthode
Le bon sens est la chose du monde la mieux partagée.|Descartes|Discours de la méthode
L'homme est par nature un animal politique.|Aristote|Politique
Une hirondelle ne fait pas le printemps.|Aristote|Éthique à Nicomaque
L'homme est condamné à être libre.|Sartre|L'existentialisme est un humanisme
L'enfer, c'est les autres.|Sartre|Huis clos
Le cœur a ses raisons que la raison ne connaît point.|Pascal|Pensées
L'homme n'est qu'un roseau, le plus faible de la nature ; mais c'est un roseau pensant.|Pascal|Pensées
Ne pouvant faire que ce qui est juste fût fort, on a fait que ce qui est fort fût juste.|Pascal|Pensées
Le moi n'est pas maître dans sa propre maison.|Freud|Une difficulté de la psychanalyse
Dieu est mort.|Nietzsche|Le Gai Savoir
L'État, c'est le plus froid de tous les monstres froids.|Nietzsche|Ainsi parlait Zarathoustra
Agis uniquement d'après la maxime grâce à laquelle tu peux vouloir en même temps qu'elle devienne une loi universelle.|Kant|Fondements de la métaphysique des mœurs
Aie le courage de te servir de ton propre entendement.|Kant|Qu'est-ce que les Lumières ?
L'homme est né libre, et partout il est dans les fers.|Rousseau|Du contrat social
L'obéissance à la loi qu'on s'est prescrite est liberté.|Rousseau|Du contrat social
Malheur à qui n'a plus rien à désirer !|Rousseau|Julie ou la Nouvelle Héloïse
Ce qui est rationnel est réel ; et ce qui est réel est rationnel.|Hegel|Principes de la philosophie du droit
La religion est l'opium du peuple.|Marx|Critique de la philosophie du droit de Hegel
La mort n'est rien pour nous.|Épicure|Lettre à Ménécée
On ne naît pas femme : on le devient.|Simone de Beauvoir|Le Deuxième Sexe
Les limites de mon langage signifient les limites de mon monde.|Wittgenstein|Tractatus logico-philosophicus
Toute conscience est conscience de quelque chose.|Husserl|Méditations cartésiennes
L'opinion pense mal ; elle ne pense pas.|Bachelard|La Formation de l'esprit scientifique
Science sans conscience n'est que ruine de l'âme.|Rabelais|Pantagruel
Le pessimisme est d'humeur ; l'optimisme est de volonté.|Alain|Propos sur le bonheur
L'homme est la mesure de toutes choses.|Protagoras|rapporté par Platon dans le Théétète
On ne se baigne jamais deux fois dans le même fleuve.|Héraclite|Fragments`;

  // --- Français : mots de dictée (mot|cycle 2, 3 ou 4) ---
  const FR_DICTEE = `maison|2
chat|2
école|2
lapin|2
vélo|2
jardin|2
chocolat|2
fleur|2
soleil|2
ballon|2
cheval|2
poisson|2
oiseau|2
garçon|2
fille|2
livre|2
chaise|2
fenêtre|2
arbre|2
pomme|2
maman|2
papa|2
bonjour|2
merci|2
aujourd'hui|3
beaucoup|3
toujours|3
longtemps|3
maintenant|3
quelquefois|3
pourtant|3
ensuite|3
bientôt|3
déjà|3
écureuil|3
montagne|3
champignon|3
bibliothèque|3
hôpital|3
château|3
forêt|3
île|3
fête|3
pharmacie|3
éléphant|3
orthographe|3
grenouille|3
gymnase|3
accueil|4
conscience|4
succès|4
symptôme|4
rythme|4
connaissance|4
occasion|4
parallèle|4
développement|4
environnement|4
mathématiques|4
philosophie|4
enthousiasme|4
exceptionnel|4
chrysanthème|4
apparaître|4
abîme|4
atmosphère|4
hypothèse|4
psychologie|4`;
