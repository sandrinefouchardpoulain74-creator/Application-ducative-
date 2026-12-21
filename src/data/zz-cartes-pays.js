  // ===== Jeu « Cartes » : table de référence des pays (noms français usuels et officiels, capitales) =====
  // Code ISO 3166 alpha-3 (identifiant des cartes Natural Earth) : nom|capitale|ISO alpha-2 (drapeau)|continents
  // Continents : EU Europe, AF Afrique, AS Asie, AM Amériques, OC Océanie (Russie et Turquie : Europe et Asie).
  // Capitales « - » : non demandées dans le mode Capitales (statut disputé ; voir la fiche du territoire).
  const CARTES_PAYS_TXT = `AFG|Afghanistan|Kaboul|AF|AS
ZAF|Afrique du Sud|Pretoria|ZA|AF
ALB|Albanie|Tirana|AL|EU
DZA|Algérie|Alger|DZ|AF
DEU|Allemagne|Berlin|DE|EU
AND|Andorre|Andorre-la-Vieille|AD|EU
AGO|Angola|Luanda|AO|AF
ATG|Antigua-et-Barbuda|Saint John's|AG|AM
SAU|Arabie saoudite|Riyad|SA|AS
ARG|Argentine|Buenos Aires|AR|AM
ARM|Arménie|Erevan|AM|AS
AUS|Australie|Canberra|AU|OC
AUT|Autriche|Vienne|AT|EU
AZE|Azerbaïdjan|Bakou|AZ|AS
BHS|Bahamas|Nassau|BS|AM
BHR|Bahreïn|Manama|BH|AS
BGD|Bangladesh|Dacca|BD|AS
BRB|Barbade|Bridgetown|BB|AM
BEL|Belgique|Bruxelles|BE|EU
BLZ|Belize|Belmopan|BZ|AM
BEN|Bénin|Porto-Novo|BJ|AF
BTN|Bhoutan|Thimphou|BT|AS
BLR|Biélorussie|Minsk|BY|EU
MMR|Birmanie|Naypyidaw|MM|AS
BOL|Bolivie|Sucre|BO|AM
BIH|Bosnie-Herzégovine|Sarajevo|BA|EU
BWA|Botswana|Gaborone|BW|AF
BRA|Brésil|Brasilia|BR|AM
BRN|Brunei|Bandar Seri Begawan|BN|AS
BGR|Bulgarie|Sofia|BG|EU
BFA|Burkina Faso|Ouagadougou|BF|AF
BDI|Burundi|Gitega|BI|AF
KHM|Cambodge|Phnom Penh|KH|AS
CMR|Cameroun|Yaoundé|CM|AF
CAN|Canada|Ottawa|CA|AM
CPV|Cap-Vert|Praia|CV|AF
CHL|Chili|Santiago|CL|AM
CHN|Chine|Pékin|CN|AS
CYP|Chypre|Nicosie|CY|EU
COL|Colombie|Bogota|CO|AM
COM|Comores|Moroni|KM|AF
COG|Congo|Brazzaville|CG|AF
PRK|Corée du Nord|Pyongyang|KP|AS
KOR|Corée du Sud|Séoul|KR|AS
CRI|Costa Rica|San José|CR|AM
CIV|Côte d'Ivoire|Yamoussoukro|CI|AF
HRV|Croatie|Zagreb|HR|EU
CUB|Cuba|La Havane|CU|AM
DNK|Danemark|Copenhague|DK|EU
DJI|Djibouti|Djibouti|DJ|AF
DMA|Dominique|Roseau|DM|AM
EGY|Égypte|Le Caire|EG|AF
ARE|Émirats arabes unis|Abou Dabi|AE|AS
ECU|Équateur|Quito|EC|AM
ERI|Érythrée|Asmara|ER|AF
ESP|Espagne|Madrid|ES|EU
EST|Estonie|Tallinn|EE|EU
SWZ|Eswatini|Mbabane|SZ|AF
USA|États-Unis|Washington|US|AM
ETH|Éthiopie|Addis-Abeba|ET|AF
FJI|Fidji|Suva|FJ|OC
FIN|Finlande|Helsinki|FI|EU
FRA|France|Paris|FR|EU
GAB|Gabon|Libreville|GA|AF
GMB|Gambie|Banjul|GM|AF
GEO|Géorgie|Tbilissi|GE|AS
GHA|Ghana|Accra|GH|AF
GRC|Grèce|Athènes|GR|EU
GRD|Grenade|Saint-Georges|GD|AM
GTM|Guatemala|Guatemala|GT|AM
GIN|Guinée|Conakry|GN|AF
GNQ|Guinée équatoriale|Malabo|GQ|AF
GNB|Guinée-Bissau|Bissau|GW|AF
GUY|Guyana|Georgetown|GY|AM
HTI|Haïti|Port-au-Prince|HT|AM
HND|Honduras|Tegucigalpa|HN|AM
HUN|Hongrie|Budapest|HU|EU
IND|Inde|New Delhi|IN|AS
IDN|Indonésie|Jakarta|ID|AS
IRQ|Irak|Bagdad|IQ|AS
IRN|Iran|Téhéran|IR|AS
IRL|Irlande|Dublin|IE|EU
ISL|Islande|Reykjavik|IS|EU
ISR|Israël|-|IL|AS
ITA|Italie|Rome|IT|EU
JAM|Jamaïque|Kingston|JM|AM
JPN|Japon|Tokyo|JP|AS
JOR|Jordanie|Amman|JO|AS
KAZ|Kazakhstan|Astana|KZ|AS
KEN|Kenya|Nairobi|KE|AF
KGZ|Kirghizistan|Bichkek|KG|AS
KIR|Kiribati|Tarawa-Sud|KI|OC
KOS|Kosovo|Pristina|XK|EU
KWT|Koweït|Koweït|KW|AS
LAO|Laos|Vientiane|LA|AS
LSO|Lesotho|Maseru|LS|AF
LVA|Lettonie|Riga|LV|EU
LBN|Liban|Beyrouth|LB|AS
LBR|Liberia|Monrovia|LR|AF
LBY|Libye|Tripoli|LY|AF
LIE|Liechtenstein|Vaduz|LI|EU
LTU|Lituanie|Vilnius|LT|EU
LUX|Luxembourg|Luxembourg|LU|EU
MKD|Macédoine du Nord|Skopje|MK|EU
MDG|Madagascar|Antananarivo|MG|AF
MYS|Malaisie|Kuala Lumpur|MY|AS
MWI|Malawi|Lilongwe|MW|AF
MDV|Maldives|Malé|MV|AS
MLI|Mali|Bamako|ML|AF
MLT|Malte|La Valette|MT|EU
MAR|Maroc|Rabat|MA|AF
MHL|Marshall (îles)|Majuro|MH|OC
MUS|Maurice|Port-Louis|MU|AF
MRT|Mauritanie|Nouakchott|MR|AF
MEX|Mexique|Mexico|MX|AM
FSM|Micronésie|Palikir|FM|OC
MDA|Moldavie|Chisinau|MD|EU
MCO|Monaco|Monaco|MC|EU
MNG|Mongolie|Oulan-Bator|MN|AS
MNE|Monténégro|Podgorica|ME|EU
MOZ|Mozambique|Maputo|MZ|AF
NAM|Namibie|Windhoek|NA|AF
NRU|Nauru|Yaren|NR|OC
NPL|Népal|Katmandou|NP|AS
NIC|Nicaragua|Managua|NI|AM
NER|Niger|Niamey|NE|AF
NGA|Nigeria|Abuja|NG|AF
NOR|Norvège|Oslo|NO|EU
NZL|Nouvelle-Zélande|Wellington|NZ|OC
OMN|Oman|Mascate|OM|AS
UGA|Ouganda|Kampala|UG|AF
UZB|Ouzbékistan|Tachkent|UZ|AS
PAK|Pakistan|Islamabad|PK|AS
PLW|Palaos|Ngerulmud|PW|OC
PSX|Palestine|-|PS|AS
PAN|Panama|Panama|PA|AM
PNG|Papouasie-Nouvelle-Guinée|Port Moresby|PG|OC
PRY|Paraguay|Asuncion|PY|AM
NLD|Pays-Bas|Amsterdam|NL|EU
PER|Pérou|Lima|PE|AM
PHL|Philippines|Manille|PH|AS
POL|Pologne|Varsovie|PL|EU
PRT|Portugal|Lisbonne|PT|EU
QAT|Qatar|Doha|QA|AS
CAF|République centrafricaine|Bangui|CF|AF
COD|République démocratique du Congo|Kinshasa|CD|AF
DOM|République dominicaine|Saint-Domingue|DO|AM
ROU|Roumanie|Bucarest|RO|EU
GBR|Royaume-Uni|Londres|GB|EU
RUS|Russie|Moscou|RU|EU AS
RWA|Rwanda|Kigali|RW|AF
KNA|Saint-Christophe-et-Niévès|Basseterre|KN|AM
SMR|Saint-Marin|Saint-Marin|SM|EU
VAT|Vatican|Vatican|VA|EU
VCT|Saint-Vincent-et-les-Grenadines|Kingstown|VC|AM
LCA|Sainte-Lucie|Castries|LC|AM
SLB|Salomon (îles)|Honiara|SB|OC
SLV|Salvador|San Salvador|SV|AM
WSM|Samoa|Apia|WS|OC
STP|Sao Tomé-et-Principe|São Tomé|ST|AF
SEN|Sénégal|Dakar|SN|AF
SRB|Serbie|Belgrade|RS|EU
SYC|Seychelles|Victoria|SC|AF
SLE|Sierra Leone|Freetown|SL|AF
SGP|Singapour|Singapour|SG|AS
SVK|Slovaquie|Bratislava|SK|EU
SVN|Slovénie|Ljubljana|SI|EU
SOM|Somalie|Mogadiscio|SO|AF
SDN|Soudan|Khartoum|SD|AF
SDS|Soudan du Sud|Djouba|SS|AF
LKA|Sri Lanka|Sri Jayawardenapura Kotte|LK|AS
SWE|Suède|Stockholm|SE|EU
CHE|Suisse|Berne|CH|EU
SUR|Suriname|Paramaribo|SR|AM
SYR|Syrie|Damas|SY|AS
TJK|Tadjikistan|Douchanbé|TJ|AS
TWN|Taïwan|-|TW|AS
TZA|Tanzanie|Dodoma|TZ|AF
TCD|Tchad|N'Djaména|TD|AF
CZE|Tchéquie|Prague|CZ|EU
THA|Thaïlande|Bangkok|TH|AS
TLS|Timor oriental|Dili|TL|AS
TGO|Togo|Lomé|TG|AF
TON|Tonga|Nukuʻalofa|TO|OC
TTO|Trinité-et-Tobago|Port-d'Espagne|TT|AM
TUN|Tunisie|Tunis|TN|AF
TKM|Turkménistan|Achgabat|TM|AS
TUR|Turquie|Ankara|TR|EU AS
TUV|Tuvalu|Funafuti|TV|OC
UKR|Ukraine|Kyiv|UA|EU
URY|Uruguay|Montevideo|UY|AM
VUT|Vanuatu|Port-Vila|VU|OC
VEN|Venezuela|Caracas|VE|AM
VNM|Viêt Nam|Hanoï|VN|AS
YEM|Yémen|Sanaa|YE|AS
ZMB|Zambie|Lusaka|ZM|AF
ZWE|Zimbabwe|Harare|ZW|AF`;
  // Autres territoires dessinés (non souverains) : touchables en entraînement libre, jamais demandés.
  const CARTES_TERR_TXT = `GRL|Groenland|Danemark
FRO|Îles Féroé|Danemark
ALD|Åland|Finlande
GIB|Gibraltar|Royaume-Uni
IMN|Île de Man|Royaume-Uni
JEY|Jersey|Royaume-Uni
GGY|Guernesey|Royaume-Uni
BMU|Bermudes|Royaume-Uni
AIA|Anguilla|Royaume-Uni
VGB|Îles Vierges britanniques|Royaume-Uni
CYM|Îles Caïmans|Royaume-Uni
TCA|Îles Turques-et-Caïques|Royaume-Uni
MSR|Montserrat|Royaume-Uni
SHN|Sainte-Hélène|Royaume-Uni
PCN|Îles Pitcairn|Royaume-Uni
SGS|Géorgie du Sud-et-les Îles Sandwich du Sud|Royaume-Uni
IOT|Territoire britannique de l'océan Indien|Royaume-Uni (revendiqué par Maurice)
FLK|Îles Malouines|Royaume-Uni (revendiquées par l'Argentine)
HKG|Hong Kong|Chine
MAC|Macao|Chine
ABW|Aruba|Pays-Bas
CUW|Curaçao|Pays-Bas
SXM|Saint-Martin (partie néerlandaise)|Pays-Bas
MAF|Saint-Martin|France
BLM|Saint-Barthélemy|France
SPM|Saint-Pierre-et-Miquelon|France
GUF|Guyane française|France
GLP|Guadeloupe|France
MTQ|Martinique|France
REU|La Réunion|France
MYT|Mayotte|France
NCL|Nouvelle-Calédonie|France
PYF|Polynésie française|France
WLF|Wallis-et-Futuna|France
ATF|Terres australes et antarctiques françaises|France
PRI|Porto Rico|États-Unis
VIR|Îles Vierges des États-Unis|États-Unis
GUM|Guam|États-Unis
ASM|Samoa américaines|États-Unis
MNP|Îles Mariannes du Nord|États-Unis
COK|Îles Cook|Nouvelle-Zélande (État associé)
NIU|Niue|Nouvelle-Zélande (État associé)
NFK|Île Norfolk|Australie
IOA|Île Christmas et îles Cocos|Australie
HMD|Îles Heard-et-MacDonald|Australie
SAH|Sahara occidental|territoire au statut non réglé (ONU)`;
  const CARTES_PAYS = {}, CARTES_TERR = {};
  CARTES_PAYS_TXT.split("\n").forEach(l => { const p = l.split("|"); CARTES_PAYS[p[0]] = { id: p[0], nom: p[1], cap: p[2] === "-" ? "" : p[2], iso2: p[3], co: p[4].split(" ") }; });
  CARTES_TERR_TXT.split("\n").forEach(l => { const p = l.split("|"); CARTES_TERR[p[0]] = { id: p[0], nom: p[1], de: p[2] }; });
  // Précisions affichées dans la fiche (territoires au statut particulier, capitales disputées)
  const CARTES_NOTE = {
    ISR: "Capitale : le statut de Jérusalem est disputé ; la France, comme la plupart des États, a son ambassade à Tel-Aviv.",
    PSX: "État reconnu par la France en 2025. Territoires : Cisjordanie et bande de Gaza ; le statut de Jérusalem est disputé.",
    TWN: "Territoire dont le statut est disputé ; la France ne le reconnaît pas comme État. Ville principale : Taipei.",
    KOS: "État reconnu par la France depuis 2008 ; il n'est pas reconnu par tous les pays.",
    SAH: "Territoire au statut non réglé, inscrit par l'ONU sur la liste des territoires non autonomes.",
    BOL: "Sucre est la capitale constitutionnelle ; le gouvernement siège à La Paz.",
    CIV: "Yamoussoukro est la capitale politique ; Abidjan est la capitale économique.",
    ZAF: "Pretoria est la capitale administrative ; Le Cap (législative) et Bloemfontein (judiciaire) sont les deux autres capitales.",
    NLD: "Amsterdam est la capitale ; le gouvernement siège à La Haye.",
    BDI: "Gitega est la capitale politique depuis 2019 ; Bujumbura reste la capitale économique.",
    UKR: "On écrit aussi Kiev.",
    GUF: "Département et région d'outre-mer : partie intégrante de la France et de l'Union européenne (chef-lieu : Cayenne).",
    GLP: "Département et région d'outre-mer : partie intégrante de la France et de l'Union européenne (chef-lieu : Basse-Terre).",
    MTQ: "Département et région d'outre-mer : partie intégrante de la France et de l'Union européenne (chef-lieu : Fort-de-France).",
    REU: "Département et région d'outre-mer : partie intégrante de la France et de l'Union européenne (chef-lieu : Saint-Denis).",
    MYT: "Département et région d'outre-mer : partie intégrante de la France et de l'Union européenne (chef-lieu : Mamoudzou).",
    GRL: "Territoire autonome du royaume du Danemark (chef-lieu : Nuuk) ; c'est la plus grande île du monde."
  };
  // Drapeau en emoji à partir du code ISO alpha-2
  const carteDrapeau = iso2 => iso2 && iso2.length === 2 ? String.fromCodePoint(...[...iso2.toUpperCase()].map(c => 127397 + c.charCodeAt(0))) : "";
  // Continents et océans (carte des plus jeunes) : à l'école, on compte 6 continents et 5 océans
  const CARTES_CONTINENTS = {
    AFRIQUE: { nom: "Afrique", note: "Continent traversé par l'équateur. Le Sahara, au nord, est le plus grand désert chaud du monde." },
    AMERIQUE: { nom: "Amérique", note: "On la partage souvent en Amérique du Nord et Amérique du Sud." },
    ANTARCTIQUE: { nom: "Antarctique", note: "Continent couvert de glace, autour du pôle Sud. Personne n'y vit toute l'année, sauf des scientifiques dans des bases." },
    ASIE: { nom: "Asie", note: "Le plus grand continent et le plus peuplé." },
    EUROPE: { nom: "Europe", note: "Le continent où se trouve la France métropolitaine." },
    OCEANIE: { nom: "Océanie", note: "L'Australie, la Nouvelle-Zélande et de nombreuses îles de l'océan Pacifique." },
    PACIFIQUE: { nom: "océan Pacifique", note: "Le plus grand océan du monde." },
    ATLANTIQUE: { nom: "océan Atlantique", note: "Le deuxième plus grand océan. Il borde les côtes ouest de la France." },
    INDIEN: { nom: "océan Indien", note: "Il baigne l'Afrique de l'Est, l'Asie du Sud et l'Australie. La Réunion et Mayotte s'y trouvent." },
    ARCTIQUE: { nom: "océan Arctique", note: "Le plus petit océan, autour du pôle Nord. Il est en partie couvert de glace." },
    AUSTRAL: { nom: "océan Austral", note: "L'océan qui entoure l'Antarctique." }
  };
  // Les 27 États membres de l'Union européenne (depuis 2020)
  const CARTES_UE = "AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE".split(" ");
