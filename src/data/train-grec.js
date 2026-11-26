  // ===== Banque de l'entraînement : grec ancien =====
  // Les 24 lettres : majuscule|minuscule|nom|son
  const GR_ALPHA = `Α|α|alpha|[a]
Β|β|bêta|[b]
Γ|γ|gamma|[g] dur
Δ|δ|delta|[d]
Ε|ε|epsilon|[é] bref
Ζ|ζ|zêta|[dz]
Η|η|êta|[è] long
Θ|θ|thêta|[th]
Ι|ι|iota|[i]
Κ|κ|kappa|[k]
Λ|λ|lambda|[l]
Μ|μ|mu|[m]
Ν|ν|nu|[n]
Ξ|ξ|xi|[ks]
Ο|ο|omicron|[o] bref
Π|π|pi|[p]
Ρ|ρ|rhô|[r]
Σ|σ (ς en fin de mot)|sigma|[s]
Τ|τ|tau|[t]
Υ|υ|upsilon|[u]
Φ|φ|phi|[f]
Χ|χ|khi|[kh]
Ψ|ψ|psi|[ps]
Ω|ω|oméga|[o] long`;
  // Vocabulaire des chapitres (5e → Terminale) : mot (énoncé)|sens|catégorie (n, v, adj, mot)
  const GR_WORDS = `ὁ λόγος, -ου|la parole, le discours|n
ὁ ἄνθρωπος, -ου|l'être humain|n
ὁ ἵππος, -ου|le cheval|n
ὁ οὐρανός, -οῦ|le ciel|n
τὸ ὕδωρ, ὕδατος|l'eau|n
ὁ βίος, -ου|la vie|n
ἡ γῆ, γῆς|la terre|n
ὁ χρόνος, -ου|le temps|n
ὁ δῆμος, -ου|le peuple|n
ἡ πόλις, -εως|la cité|n
ὁ ἥρως, -ωος|le héros|n
ἡ θάλαττα, -ης|la mer|n
ἡ ἐλαία, -ας|l'olivier|n
ὁ θεός, -οῦ|le dieu|n
ἡ θεά, -ᾶς|la déesse|n
ὁ ἀγών, -ῶνος|le concours, la lutte|n
ὁ ἀθλητής, -οῦ|l'athlète|n
τὸ θέατρον, -ου|le théâtre|n
ὁ χορός, -οῦ|le chœur|n
ὁ φίλος, -ου|l'ami|n
ὁ λίθος, -ου|la pierre|n
τὸ δῶρον, -ου|le cadeau|n
ὁ ποταμός, -οῦ|le fleuve|n
ἡ ὁδός, -οῦ|la route, le chemin|n
τὸ ζῷον, -ου|l'animal, l'être vivant|n
ἡ οἰκία, -ας|la maison|n
ὁ δοῦλος, -ου|l'esclave|n
ὁ παῖς, παιδός|l'enfant|n
ὁ διδάσκαλος, -ου|le maître (d'école)|n
ὁ πολίτης, -ου|le citoyen|n
ὁ δεσπότης, -ου|le maître (de maison)|n
ὁ νόμος, -ου|la loi|n
ἡ ναῦς, νεώς|le navire|n
ὁ πόλεμος, -ου|la guerre|n
τὰ ὅπλα, -ων|les armes|n
ἡ χώρα, -ας|le pays, la région|n
ἡ τιμή, -ῆς|l'honneur|n
ἡ νίκη, -ης|la victoire|n
ὁ στρατηγός, -οῦ|le général, le stratège|n
ὁ βασιλεύς, -έως|le roi|n
ὁ χρυσός, -οῦ|l'or|n
ὁ ταῦρος, -ου|le taureau|n
τὸ τεῖχος, -ους|le mur, le rempart|n
ἡ ἐλευθερία, -ας|la liberté|n
ὁ στρατιώτης, -ου|le soldat|n
ἡ ἀνδρεία, -ας|le courage|n
ἡ μάχη, -ης|la bataille|n
ὁ βάρβαρος, -ου|l'étranger (non grec)|n
ἡ ἱστορία, -ας|l'enquête, l'histoire|n
ὁ ῥήτωρ, -ορος|l'orateur|n
ὁ φιλόσοφος, -ου|le philosophe|n
ἡ ἀλήθεια, -ας|la vérité|n
τὸ θηρίον, -ου|la bête sauvage|n
ὁ κύων, κυνός|le chien|n
ἡ ἀλώπηξ, -εκος|le renard|n
ὁ λύκος, -ου|le loup|n
ἡ φύσις, -εως|la nature|n
ἡ ὕβρις, -εως|la démesure|n
τὸ μαντεῖον, -ου|l'oracle|n
ἡ θυσία, -ας|le sacrifice|n
ὁ μάντις, -εως|le devin|n
ὁ ξένος, -ου|l'étranger, l'hôte|n
ἡ γλῶσσα, -ης|la langue|n
τὸ ἔθνος, -ους|le peuple, la nation|n
ἡ νῆσος, -ου|l'île|n
ὁ πόντος, -ου|la haute mer|n
ὁ νόστος, -ου|le retour|n
ὁ κόραξ, -ακος|le corbeau|n
τὸ σῶμα, -ατος|le corps|n
ὁ δαίμων, -ονος|la divinité, le génie|n
ἡ ἀγορά, -ᾶς|la place publique|n
ὁ δικαστής, -οῦ|le juge, le juré|n
ἡ δίκη, -ης|la justice, le procès|n
ἡ ψῆφος, -ου|le jeton de vote|n
ὁ ναός, -οῦ|le temple|n
ὁ βωμός, -οῦ|l'autel|n
ἡ ἑορτή, -ῆς|la fête|n
ἡ εὐσέβεια, -ας|la piété|n
ἡ γυνή, γυναικός|la femme|n
ὁ ἀνήρ, ἀνδρός|l'homme (le mâle), le mari|n
ὁ ἔρως, -ωτος|l'amour, le désir|n
ὁ γάμος, -ου|le mariage|n
ὁ ἀδελφός, -οῦ|le frère|n
ἡ εἰρήνη, -ης|la paix|n
ἡ βιβλιοθήκη, -ης|la bibliothèque|n
ἡ σοφία, -ας|la sagesse|n
ἡ ἀρετή, -ῆς|la vertu, l'excellence|n
ἡ εὐδαιμονία, -ας|le bonheur|n
ὁ θάνατος, -ου|la mort|n
ἡ ἀρχή, -ῆς|le commencement, le principe|n
ὁ ἥλιος, -ου|le soleil|n
ὁ ἰατρός, -οῦ|le médecin|n
ἡ τέχνη, -ης|l'art, le savoir-faire|n
ἡ μηχανή, -ῆς|la machine|n
ὁ τέκτων, -ονος|le charpentier, l'artisan|n
ἡ Μοῦσα, -ης|la Muse|n
τὸ φῶς, φωτός|la lumière|n
τὸ ἄστρον, -ου|l'astre|n
ὁ ἀοιδός, -οῦ|l'aède, le chanteur|n
ἡ μῆνις, -ιδος|la colère|n
ἡ τραγῳδία, -ας|la tragédie|n
ἡ ψυχή, -ῆς|l'âme|n
ὁ φόβος, -ου|la peur|n
ἡ σχολή, -ῆς|le loisir|n
ἡ φωνή, -ῆς|la voix|n
εἰμί|être|v
λύω|délier, libérer|v
ἄγω|conduire, mener|v
γράφω|écrire|v
λέγω|dire|v
πέμπω|envoyer|v
μανθάνω|apprendre|v
διδάσκω|enseigner|v
φιλέω|aimer|v
πλέω|naviguer|v
λείπω|laisser|v
λαμβάνω|prendre, recevoir|v
ἔρχομαι|venir, aller|v
ὁράω|voir|v
οἶδα|savoir|v
φημί|affirmer|v
χαίρω|se réjouir|v
νικάω|vaincre|v
ἀείδω|chanter|v
ποιέω|faire, fabriquer|v
εὑρίσκω|trouver|v
θάπτω|enterrer|v
φεύγω|fuir|v
καλός, ή, όν|beau|adj
ἀγαθός, ή, όν|bon, brave|adj
σοφός, ή, όν|sage, savant|adj
ἀθάνατος, ος, ον|immortel|adj
ἱερός, ά, όν|sacré|adj
μικρός, ά, όν|petit|adj
μέγας, μεγάλη, μέγα|grand|adj
πολύς, πολλή, πολύ|nombreux|adj
πᾶς, πᾶσα, πᾶν|tout, chaque|adj
εὐδαίμων, ων, ον|heureux|adj
ἀληθής, ής, ές|vrai|adj
κοινός, ή, όν|commun|adj
ἄλλος, η, ο|autre|adj
καί|et, aussi|mot
ἀλλά|mais|mot
γάρ|car|mot
οὖν|donc|mot
οὐ (οὐκ, οὐχ)|ne… pas (fait réel)|mot
μή|ne… pas (défense, souhait)|mot
οὐδείς|personne, aucun|mot
καίπερ|bien que (+ participe)|mot
ἐγώ|je, moi|mot
σύ|tu, toi|mot
ἡμεῖς|nous|mot
ὑμεῖς|vous|mot`;
  // L'article défini : [genre, nombre, cas, forme]
  const GR_ART = { "masculin": { sg: "ὁ τόν τοῦ τῷ", pl: "οἱ τούς τῶν τοῖς" }, "féminin": { sg: "ἡ τήν τῆς τῇ", pl: "αἱ τάς τῶν ταῖς" }, "neutre": { sg: "τό τό τοῦ τῷ", pl: "τά τά τῶν τοῖς" } };
  const GR_ART_CAS = ["nominatif", "accusatif", "génitif", "datif"];
