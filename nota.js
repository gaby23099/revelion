/* Înțelege ce scriu oamenii liber („6 beri, 2 sticle de vin alb și niște mici”) și adună tot. Fără DOM; îl folosesc și scriptul tabelului, și testele. */
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Nota = m; })(this, function () {
  /* s = secțiunea, t = numele, re = cum îl scrie lumea (fără diacritice), um = [una, mai multe],
     din = ce cumpărăm pentru una: [produs, cât], b = câți litri/kg are una, d = cât socotim când nu scrie cât,
     alte măsuri: câte „una” înseamnă o sticlă, un pahar, o porție, o pungă, un bax */
  const B = 'Băutură', M = 'Mâncare', A = 'Altele', STICLE = ['sticlă', 'sticle'], BUC = ['bucată', 'bucăți'], PORTII = ['porție', 'porții'], PUNGI = ['pungă', 'pungi'], KG = ['kg', 'kg'];
  const T = (t, re, id, extra) => Object.assign({ s: B, t, re, um: STICLE, din: [[id, 0.7]], b: 0.7, d: 0.25, pahar: 0.05 / 0.7 }, extra);
  const CAT = [
    { s: B, t: 'Bere fără alcool', re: 'ber[ei] (?:(?:la )?(?:doz[ae]|sticl[ae]) )?(?:fara alcool|nealcoolic[ae])', um: STICLE, din: [['bere-0', 0.5]], b: 0.5, d: 4, pahar: 0.8, bax: 24, naveta: 20 },
    { s: B, t: 'Bere', re: 'ber(?:ea?|i|ile)|beric[ai]|heineken|ursus|timisoreana|ciuc|stella|tuborg|carlsberg|corona|peroni|becks?|staropramen|silva|bucegi|bergenbier', um: STICLE, din: [['bere', 0.5]], b: 0.5, d: 4, pahar: 0.8, bax: 24, naveta: 20 },
    { s: B, t: 'Vin fiert', re: 'vin fiert', um: STICLE, din: [['vin-rosu', 0.75]], b: 0.75, d: 0.5, pahar: 0.25, bax: 6 },
    { s: B, t: 'Vin roșu', re: 'vin(?:uri|ul)? (?:(?:sec|demisec|dulce|demidulce) )?rosu|vin(?:uri|ul)? rosii|rosu', um: STICLE, din: [['vin-rosu', 0.75]], b: 0.75, d: 1, pahar: 0.2, bax: 6 },
    { s: B, t: 'Vin alb', re: 'vin(?:uri|ul)? (?:(?:sec|demisec|dulce|demidulce) )?albe?|albe?$', um: STICLE, din: [['vin-alb', 0.75]], b: 0.75, d: 1, pahar: 0.2, bax: 6 },
    { s: B, t: 'Vin', re: 'vin(?:uri|ul)?', um: STICLE, din: [['vin-alb', 0.75]], b: 0.75, d: 1, pahar: 0.2, bax: 6 },
    { s: B, t: 'Prosecco', re: 'vin spumant|pross?ecc?o|sampani[ei]|spumante?', um: STICLE, din: [['spumant', 0.75]], b: 0.75, d: 0.5, pahar: 0.2, bax: 6 },
    { s: B, t: 'Gin tonic', re: 'gin(?:uri)? ?(?:cu |and |n )?(?:apa )?tonic[ae]?', um: ['pahar', 'pahare'], din: [['gin', 0.05], ['tonica', 0.15]], b: 0.2, d: 3, pahar: 1, sticla: 14 },
    T('Whisky', 'whisk(?:e)?y(?:-?uri|-?ul)?|wisk[iy]|wiskey|whiski|viski|jack(?: daniel\'?s?)?|jameson|chivas|ballantine\'?s?|johnn?(?:y|ie) walker|bourbon', 'whisky'),
    T('Vodcă', 'vo[dt][ck]a|vo[dt][ck]i|absolut|finlandia|smirnoff|stalinskaya', 'vodka'),
    T('Gin', 'gin(?:uri)?|bombay|beefeater|gordon\'?s?', 'gin'),
    ...[['Rom', 'rom(?:uri)?|bacardi|havana(?: club)?|captain morgan'], ['Tequila', 'tequil(?:a|le)|tekila'], ['Coniac', 'coniac(?:uri)?|cognac|brandy|vinars|metaxa'], ['Țuică', 'tuic(?:a|i)|palinc(?:a|i)|horinca|jinars|rachiu'], ['Aperol', 'aperol(?: spritz)?|campari|martini|vermut']].map(([t, re]) => T(t, re, '', { din: [] })),
    { s: B, t: 'Energizant', re: 'energizante?|red ?bull|monster|hell', um: STICLE, din: [], b: 0.25, d: 1, bax: 24 }, { s: B, t: 'Cidru', re: 'cidru|somersby|strongbow', um: STICLE, din: [], b: 0.5, d: 2, bax: 24 },
    T('Lichior', 'lichior(?:uri)?(?: de (?:amaretto|migdale))?|j(?:a|ae)ger(?:meister)?|bailey\'?s|amm?aret?to|disaronno|limoncell?o|cointreau|triple sec|sambuc[ac]a?|kahlua|malibu|visinat[ae]|afinat[ae]|absint|curacao|ouzo', 'lichior'),
    { s: B, t: 'Cola', re: 'coca[ -]?cola|cola|cole|pepsi|coca', um: STICLE, mar: '2 l', din: [['cola', 2]], b: 2, d: 0.5, pahar: 0.125, doza: 0.165, bax: 6 },
    { s: B, t: 'Suc acidulat', re: 'sprite|fanta|fant?|mirinda|schweppes|suc(?:uri)? (?:acidulate?|carbogazos|carbogazoase)', um: STICLE, mar: '2 l', din: [['cola', 2]], b: 2, d: 0.5, pahar: 0.125, doza: 0.165, bax: 6 },
    { s: B, t: 'Suc', re: 'suc(?:uri)?|nectar|fresh|limonad[ae]|ice ?tea', um: STICLE, mar: '1 l', din: [['suc', 1]], b: 1, d: 1, pahar: 0.25, doza: 0.33, bax: 12 },
    { s: B, t: 'Apă minerală', re: 'ap[ae] (?:minerala|carbogazoasa|acidulata|cu bule)|borsec|dorna|perla harghitei|minerala', um: STICLE, mar: '2 l', din: [['apa-minerala', 2]], b: 2, d: 0.75, pahar: 0.125, doza: 0.165, bax: 6 },
    { s: B, t: 'Apă tonică', re: 'ap[ae] tonica|tonic[ae]?', um: STICLE, mar: '1 l', din: [['tonica', 1]], b: 1, d: 0.5, pahar: 0.25, doza: 0.33, bax: 12 },
    { s: B, t: 'Apă plată', re: 'ap[ae](?: plata)?', um: STICLE, mar: '2 l', din: [['apa-plata', 2]], b: 2, d: 0.75, pahar: 0.125, doza: 0.165, bax: 6 },
    { s: B, t: 'Cafea', re: 'cafe(?:a|le|luta)', um: ['ceașcă', 'cești'], din: [['cafea', 0.01]], b: 0.01, d: 2, pahar: 1 },
    { s: B, t: 'Ceai', re: 'ceai(?:uri)?', um: ['cutie', 'cutii'], din: [['ceai', 1]], b: 0, d: 0.1, pahar: 0.05 },
    { s: B, t: 'Gheață', re: 'gheata|cuburi de gheata', um: KG, din: [['gheata', 1]], b: 1, d: 0.5, punga: 2 },

    { s: M, t: 'Mici', re: 'mici|mititei|mic', um: BUC, din: [['mici', 0.06]], b: 0.06, d: 4, portie: 4 },
    { s: M, t: 'Cârnați', re: 'carnat(?:i|ei|iori)?|cabanos(?:i)?', um: PORTII, din: [['carnati', 0.2]], b: 0.2, d: 1 },
    { s: M, t: 'Pui', re: '(?:pulp[ae]|piept|aripi(?:oare)?|friptura|gratar) (?:de )?pui|aripioare|pui(?: la gratar)?', um: PORTII, din: [['pulpe-pui', 0.25]], b: 0.25, d: 1 },
    { s: M, t: 'Carne', re: 'ceaf[ae](?: de porc)?|gratare?|fripturi?c?a?|carne|porc|cotlet(?:e)?', um: PORTII, din: [['ceafa', 0.25]], b: 0.25, d: 1 },
    { s: M, t: 'Sarmale', re: 'sarmal(?:e|ute|a)', um: BUC, din: [['tocata', 0.03], ['varza-murata', 0.055], ['orez', 0.0055], ['afumatura', 0.01]], b: 0.1, d: 4, portie: 4 },
    { s: M, t: 'Salată de boeuf', re: '(?:salat[ae] )?(?:de )?(?:boeuf|beuf|bouef|biof|bof|beof)', um: PORTII, din: [['piept-pui', 0.04], ['cartofi', 0.08], ['morcovi', 0.05], ['mazare', 0.03], ['murati', 0.03], ['maioneza', 0.045]], b: 0.25, d: 1 },
    { s: M, t: 'Salată de vinete', re: 'salat[ae] (?:de )?vinete', um: PORTII, din: [['vinete', 0.1]], b: 0.1, d: 1 },
    { s: M, t: 'Salată de icre', re: '(?:salat[ae] )?(?:de )?icre', um: PORTII, din: [['icre', 0.07]], b: 0.07, d: 1 },
    { s: M, t: 'Jumări', re: 'jumari', um: PORTII, din: [['jumari', 0.05]], b: 0.05, d: 1 },
    { s: M, t: 'Mezeluri', re: 'mezeluri|salam(?:uri)?|sunca|sunculita|prosciutto|muschi file|pastrama|parizer|bacon|kaizer|muschi(?:ulet)?|leber|lebar|toba|caltabos(?:i)?|platou(?:ri)?(?: rece| reci)?', um: PORTII, din: [['salam', 0.05], ['sunca', 0.05]], b: 0.1, d: 1 },
    { s: M, t: 'Brânzeturi', re: 'branz(?:a|eturi|ica)|cascaval(?:uri)?|telemea|mozzarella|parmezan|feta|burduf', um: PORTII, din: [['cascaval', 0.05], ['telemea', 0.05]], b: 0.1, d: 1 },
    { s: M, t: 'Cartofi', re: 'cartof(?:i|iori)?(?: (?:prajiti|la cuptor|copti|natur|wedges))?|piure', um: PORTII, din: [['cartofi', 0.3]], b: 0.3, d: 1 },
    { s: M, t: 'Ciorbă', re: 'ciorb(?:a|ita)|sup[ae]', um: PORTII, din: [['pui-ciorba', 0.12], ['morcovi', 0.05], ['telina', 0.03], ['bors', 0.06], ['smantana', 0.04]], b: 0.4, d: 1 },
    { s: M, t: 'Plăcintă', re: 'placint(?:a|e|ele)(?: cu branza)?', um: PORTII, din: [['placinta', 0.12]], b: 0.12, d: 1 },
    { s: M, t: 'Murături', re: 'muraturi|murati|castraveti murati|gogosari', um: PORTII, din: [['murati', 0.1]], b: 0.1, d: 1 },
    { s: M, t: 'Măsline', re: 'masline', um: PORTII, din: [['masline', 0.05]], b: 0.05, d: 1 },
    { s: M, t: 'Ciuperci', re: 'ciuperc(?:i|ute)', um: PORTII, din: [['ciuperci', 0.2]], b: 0.2, d: 1 },
    { s: M, t: 'Pâine', re: 'pain(?:e|i|ici)|bagheta|baghete|chifl(?:a|e)', um: BUC, din: [['paine', 0.5]], b: 0.5, d: 0.5, portie: 0.3 },
    { s: M, t: 'Ouă', re: 'oua(?: umplute)?|ou', um: ['ou', 'ouă'], din: [['oua', 1]], b: 0, d: 2, portie: 2 },
    { s: M, t: 'Chipsuri', re: 'chips(?:uri)?|lays|pringles|snacks?(?:-?uri)?|rontaieli|ceva de rontait', um: PUNGI, din: [['chipsuri', 0.125]], b: 0.125, d: 1, portie: 0.5 },
    { s: M, t: 'Alune', re: 'alune|arahide|alunite', um: PUNGI, din: [['arahide', 0.15]], b: 0.15, d: 0.5, portie: 0.3 },
    { s: M, t: 'Fistic', re: 'fistic', um: PUNGI, din: [['fistic', 0.1]], b: 0.1, d: 0.5, portie: 0.5 },
    { s: M, t: 'Popcorn', re: 'popcorn|floricele', um: PUNGI, din: [['popcorn', 0.09]], b: 0.09, d: 0.5, portie: 0.5 },
    { s: M, t: 'Covrigei', re: 'covrig(?:ei|i)|saratele|sticksuri', um: PUNGI, din: [['covrigei', 0.1]], b: 0.1, d: 0.5, portie: 0.5 },
    { s: M, t: 'Tort', re: 'tort(?:uri)?', um: ['felie', 'felii'], din: [['tort', 0.12]], b: 0.12, d: 1, intreg: 10 },
    { s: M, t: 'Cozonac', re: 'cozonac(?:i|ei)?', um: BUC, din: [['cozonac', 0.5]], b: 0.5, d: 0.25, portie: 0.25 },
    { s: M, t: 'Fursecuri', re: 'fursecuri|biscuiti|dulciuri|ceva dulce|prajitur(?:a|i|ele)|napolitane|gogosi|papanasi|cheesecake|eclere?|savarin[ae]|jeleuri|acadele|turta dulce|croissant(?:e|uri)?|baclava(?:le)?|desert(?:uri)?', um: PORTII, din: [['fursecuri', 0.1]], b: 0.1, d: 1 },
    { s: M, t: 'Ciocolată', re: 'ciocolat(?:a|e)|praline|bomboane', um: PORTII, din: [['praline', 0.06]], b: 0.06, d: 1 },
    { s: M, t: 'Fructe', re: 'fructe|mandarin[ae]?|clementin[ae]|capsuni|pere|prune|piersici|rodi[ei]|zmeura|afine|cirese|visine', um: PORTII, din: [['mandarine', 0.3]], b: 0.3, d: 1 },
    ...[['Portocale', 'portocale?', 'portocale', 0.2], ['Banane', 'banan[ae]', 'banane', 0.18], ['Mere', 'mere|mar', 'mere', 0.18], ['Lămâi', 'lamai(?:e)?|lime', 'lamai', 0.15], ['Roșii', 'rosii', 'rosii', 0.1], ['Castraveți', 'castravet(?:i|e)', 'castraveti', 0.2], ['Ardei', 'ardei', 'ardei', 0.15]].map(([t, re, id, kg]) => ({ s: M, t, re, um: BUC, din: [[id, kg]], b: kg, d: 1, punga: 5 })),
    { s: M, t: 'Struguri', re: 'struguri', um: PORTII, din: [['struguri', 0.2]], b: 0.2, d: 1 },
    { s: M, t: 'Ananas', re: 'ananas(?:i)?', um: BUC, din: [['ananas', 1]], b: 0, d: 0.25, portie: 0.25 },
    ...[['Smântână', 'smantana', 'smantana'], ['Muștar', 'mustar', 'mustar'], ['Ketchup', 'ketchup|chechiup', 'ketchup'], ['Maioneză', 'maioneza', 'maioneza'], ['Hrean', 'hrean', 'hrean']].map(([t, re, id]) => ({ s: M, t, re, um: ['borcan', 'borcane'], din: [[id, 0.3]], b: 0.3, d: 0.2, sticla: 1, portie: 0.15 })),

    ...[['Pizza', 'pizz(?:a|e)', BUC], ['Tiramisu', 'tiramisu', PORTII], ['Înghețată', 'inghetat(?:a|e)', PORTII], ['Clătite', 'clatit(?:e|a)', BUC, 2], ['Slănină', 'slanin(?:a|uta)', PORTII], ['Ceapă', 'ceap(?:a|e)', BUC], ['Usturoi', 'usturoi', BUC], ['Zacuscă', 'zacusc(?:a|e)', ['borcan', 'borcane']], ['Șnițele', 'snitel(?:e|ul|uri)?', BUC, 2], ['Coaste', 'coast(?:e|a)', PORTII], ['Pește', 'pest(?:e|i)|somon|pastrav|crap|creveti|ton|calamari|sushi', PORTII], ['Paste', 'paste|macaroane|spaghete', PORTII], ['Salată', 'salat(?:a|e)', PORTII], ['Legume la grătar', 'legume', PORTII], ['Mămăligă', 'mamalig(?:a|uta)', PORTII], ['Popcorn', 'pop corn', PUNGI]].map(([t, re, um, d]) => ({ s: M, t, re, um, din: [], b: um === PORTII ? 0.2 : 0, d: d || 1 })),
    ...[['Semințe', 'semint(?:e|ele)(?: de (?:floarea(?: |-)soarelui|floare|dovleac))?', PUNGI], ['Nuci', 'nuc[ia]', PUNGI], ['Migdale', 'migdale', PUNGI], ['Caju', 'caju', PUNGI], ['Stafide', 'stafide', PUNGI], ['Vinete', 'vinete|vanata', BUC], ['Avocado', 'avocado', BUC], ['Kiwi', 'kiwi', BUC], ['Pepene', 'pepen[ei]', BUC], ['Grapefruit', 'grapefruit|grepfrut?', BUC], ['Morcovi', 'morcov(?:i)?', BUC], ['Varză', 'varza', BUC], ['Porumb', 'porumb', BUC], ['Fasole', 'fasole', PORTII], ['Humus', 'hummus|humus', PORTII], ['Guacamole', 'guacamole', PORTII], ['Burgeri', '(?:ham)?burg(?:er|ar)(?:i|e|eri)?', BUC], ['Hot dog', 'hot ?dog(?:i|s|uri)?', BUC], ['Șaorma', 's(?:h)?aorma|kebab', BUC], ['Crenvurști', 'cr(?:e|em)[mn]?vurst(?:i)?|cremwursti?', BUC], ['Sandvișuri', 'sandvi(?:s|ci|ch)(?:uri)?|sandwich(?:uri)?', BUC], ['Aperitive', 'aperitiv(?:e)?', PORTII], ['Piftie', 'pifti[ei]|racituri', PORTII], ['Drob', 'drob', PORTII], ['Curcan', 'curcan', PORTII], ['Miel', 'miel', PORTII], ['Vită', 'vita|vitel', PORTII], ['Ciolan', 'ciolan', PORTII], ['Ficăței', 'ficat(?:ei)?', PORTII], ['Tocăniță', 'tocanit[ae]|tocana|gulas', PORTII], ['Pilaf', 'pilaf|orez', PORTII], ['Lasagna', 'lasagn[ae]', PORTII], ['Nachos', 'nachos|tortilla', PUNGI], ['Unt', 'unt', ['pachet', 'pachete']], ['Lapte', 'lapte', ['cutie', 'cutii']], ['Ulei', 'ulei', STICLE], ['Miere', 'miere', ['borcan', 'borcane']], ['Gem', 'gem|dulceata', ['borcan', 'borcane']], ['Zahăr', 'zahar', KG], ['Sare', 'sare', ['pachet', 'pachete']], ['Piper', 'piper', ['pachet', 'pachete']], ['Frișcă', 'frisca', BUC], ['Sos', 'sos(?:uri)?', BUC]].map(([t, re, um]) => ({ s: M, t, re, um, din: [], b: um === KG ? 1 : um === PORTII ? 0.2 : 0, d: 1 })),
    ...[['Must', 'must'], ['Compot', 'compot'], ['Socată', 'socata'], ['Cocktailuri', 'cocktail(?:uri)?|cockteil(?:uri)?|mojito|margarita']].map(([t, re]) => ({ s: B, t, re, um: STICLE, din: [], b: 1, d: 0.5, pahar: 0.25 })),
    { s: A, t: 'Artificii', re: 'artificii|stelute', um: BUC, din: [['artificii', 1]], b: 0, d: 2 }, { s: A, t: 'Confetti', re: 'confetti', um: BUC, din: [['confetti', 1]], b: 0, d: 1 }, { s: A, t: 'Baloane', re: 'baloane', um: BUC, din: [['baloane', 1]], b: 0, d: 10 },
    { s: A, t: 'Farfurii', re: 'farfurii', um: BUC, din: [['farfurii', 1]], b: 0, d: 3 }, { s: A, t: 'Pahare', re: 'pahare', um: BUC, din: [['pahare', 1]], b: 0, d: 3 }, { s: A, t: 'Șervețele', re: 'servetele', um: BUC, din: [['servetele', 1]], b: 0, d: 10 }, { s: A, t: 'Cărbuni', re: 'carbun(?:i|e)', um: KG, din: [['carbune', 1]], b: 1, d: 3 }, { s: A, t: 'Cărți de joc', re: 'carti(?: de joc)?', um: BUC, din: [['joc', 1]], b: 0, d: 1 }
  ].map(c => Object.assign(c, { r: new RegExp('(?:^|[^a-z0-9])(' + c.re + ')(?![a-z0-9])') }));

  /* cum se cheamă exact ce a scris omul, când rândul de mai sus adună mai multe feluri: „amaretto” rămâne Amaretto, nu Lichior */
  const EXACT = [['sampani[ei]', 'Șampanie'], ['spumante?|vin spumant', 'Vin spumant'], ['palinc[ai]', 'Palincă'], ['horinca', 'Horincă'], ['jinars', 'Jinars'], ['rachiu', 'Rachiu'], ['cognac', 'Coniac'], ['brandy', 'Brandy'], ['vinars', 'Vinars'], ['metaxa', 'Metaxa'], ['aperol spritz', 'Aperol spritz'], ['campari', 'Campari'], ['martini', 'Martini'], ['vermut', 'Vermut'],
    ['red ?bull', 'Red Bull'], ['monster', 'Monster'], ['hell', 'Hell'], ['j(?:a|ae)ger(?:meister)?', 'Jägermeister'], ["bailey'?s", 'Baileys'], ['(?:lichior de )?amm?aret?to|disaronno', 'Amaretto'], ['limoncell?o', 'Limoncello'], ['cointreau', 'Cointreau'], ['triple sec', 'Triple sec'], ['sambuc[ac]a?', 'Sambuca'], ['kahlua', 'Kahlúa'], ['malibu', 'Malibu'], ['visinat[ae]', 'Vișinată'], ['afinat[ae]', 'Afinată'], ['absint', 'Absint'], ['curacao', 'Curaçao'], ['ouzo', 'Ouzo'],
    ['coca[ -]?cola', 'Coca-Cola'], ['pepsi', 'Pepsi'], ['sprite', 'Sprite'], ['fanta', 'Fanta'], ['fant?', '7Up'], ['mirinda', 'Mirinda'], ['schweppes', 'Schweppes'], ['nectar', 'Nectar'], ['fresh', 'Fresh'], ['limonad[ae]', 'Limonadă'], ['ice ?tea', 'Ice tea'], ['mojito', 'Mojito'], ['margarita', 'Margarita'],
    ['cabanos(?:i)?', 'Cabanoși'], ['pulp[ae] (?:de )?pui', 'Pulpe de pui'], ['piept (?:de )?pui', 'Piept de pui'], ['aripi(?:oare)? (?:de )?pui|aripioare', 'Aripioare'], ['friptura (?:de )?pui', 'Friptură de pui'], ['gratar (?:de )?pui|pui la gratar', 'Grătar de pui'], ['ceaf[ae](?: de porc)?', 'Ceafă'], ['gratare?', 'Grătar'], ['fripturi?c?a?', 'Friptură'], ['porc', 'Porc'], ['cotlet(?:e)?', 'Cotlet'],
    ['salam(?:uri)?', 'Salam'], ['sunca|sunculita', 'Șuncă'], ['prosciutto', 'Prosciutto'], ['muschi file', 'Mușchi file'], ['muschi(?:ulet)?', 'Mușchi'], ['pastrama', 'Pastramă'], ['parizer', 'Parizer'], ['bacon', 'Bacon'], ['kaizer', 'Kaizer'], ['leber|lebar', 'Lebăr'], ['toba', 'Tobă'], ['caltabos(?:i)?', 'Caltaboș'], ['platou(?:ri)?(?: rece| reci)?', 'Platou'], ['branz(?:a|ica)', 'Brânză'], ['cascaval(?:uri)?', 'Cașcaval'], ['telemea', 'Telemea'], ['mozzarella', 'Mozzarella'], ['parmezan', 'Parmezan'], ['feta', 'Feta'], ['burduf', 'Brânză de burduf'],
    ['piure', 'Piure'], ['sup[ae]', 'Supă'], ['castraveti murati', 'Castraveți murați'], ['gogosari', 'Gogoșari'], ['baghet[ae]e?', 'Baghetă'], ['chifl[ae]', 'Chifle'], ['snacks?(?:-?uri)?|rontaieli|ceva de rontait', 'Ronțăieli'], ['arahide', 'Arahide'], ['saratele', 'Sărățele'], ['sticksuri', 'Sticksuri'], ['covrigi', 'Covrigi'],
    ['biscuiti', 'Biscuiți'], ['dulciuri|ceva dulce', 'Dulciuri'], ['prajitur(?:a|i|ele)', 'Prăjituri'], ['desert(?:uri)?', 'Desert'], ['napolitane', 'Napolitane'], ['gogosi', 'Gogoși'], ['papanasi', 'Papanași'], ['cheesecake', 'Cheesecake'], ['eclere?', 'Eclere'], ['savarin[ae]', 'Savarine'], ['jeleuri', 'Jeleuri'], ['acadele', 'Acadele'], ['turta dulce', 'Turtă dulce'], ['croissant(?:e|uri)?', 'Croissante'], ['baclava(?:le)?', 'Baclava'], ['praline', 'Praline'], ['bomboane', 'Bomboane'],
    ['mandarin[ae]?', 'Mandarine'], ['clementin[ae]', 'Clementine'], ['capsuni', 'Căpșuni'], ['pere', 'Pere'], ['prune', 'Prune'], ['piersici', 'Piersici'], ['rodi[ei]', 'Rodii'], ['zmeura', 'Zmeură'], ['afine', 'Afine'], ['cirese', 'Cireșe'], ['visine', 'Vișine'], ['lime', 'Lime'], ['icre', 'Icre'], ['somon', 'Somon'], ['pastrav', 'Păstrăv'], ['crap', 'Crap'], ['creveti', 'Creveți'], ['ton', 'Ton'], ['calamari', 'Calamari'], ['sushi', 'Sushi'], ['macaroane', 'Macaroane'], ['spaghete', 'Spaghete'], ['kebab', 'Kebab'], ['racituri', 'Răcituri'], ['tortilla', 'Tortilla'], ['orez', 'Orez'], ['gulas', 'Gulaș'], ['dulceata', 'Dulceață'], ['stelute', 'Steluțe']
  ].map(([re, t]) => [new RegExp('^(?:' + re + ')$'), t]);
  /* cum se numără, când nu e măsura obișnuită a produsului: [cheia, una, mai multe, familia]; în aceeași familie se adună */
  const MASURI = [['doza', 'doz[ae]', 'doză', 'doze'], ['cutie', 'cuti(?:e|i)', 'cutie', 'cutii'], ['conserva', 'conserv[ae]', 'conservă', 'conserve'], ['sticla', 'sticl(?:a|e|ute|uta)|st|peturi?|pet|butelii?', 'sticlă', 'sticle'], ['pahar', 'pahar(?:e|el|ele)?', 'pahar', 'pahare'], ['pahar', 'shot(?:uri|-uri)?', 'shot', 'shoturi'], ['pahar', 'cesti|ceasca|cana|cani', 'cană', 'căni'], ['', 'porti(?:e|i)', 'porție', 'porții'], ['', 'felii?|feli[ei]', 'felie', 'felii'], ['', 'bucat(?:a|i)|buc', 'bucată', 'bucăți'], ['platou', 'platou(?:ri)?', 'platou', 'platouri'], ['borcan', 'borcan(?:e)?', 'borcan', 'borcane'], ['punga', 'pung(?:a|i|ute)', 'pungă', 'pungi'], ['punga', 'pachet(?:e|el|ele)?', 'pachet', 'pachete'], ['punga', 'plas[ae]', 'plasă', 'plase'], ['bax', 'bax(?:uri)?', 'bax', 'baxuri'], ['naveta', 'navet(?:a|e)|lazi|lada', 'ladă', 'lăzi'],
    ['tava', 'tav[ai]', 'tavă', 'tăvi'], ['caserola', 'caserol[ae]', 'caserolă', 'caserole'], ['tableta', 'tablet[ae]', 'tabletă', 'tablete'], ['oala', 'oal[ae]', 'oală', 'oale'], ['legatura', 'legatur[ai]', 'legătură', 'legături'], ['sac', 'sac(?:i|uri)?', 'sac', 'saci'], ['rola', 'rol[ae]', 'rolă', 'role'], ['set', 'set(?:uri)?', 'set', 'seturi'], ['cofraj', 'cofra(?:j|je|juri)', 'cofraj', 'cofraje']].map(([f, re, una, multe]) => ({ f, r: new RegExp('^(?:' + re + ')$'), um: [una, multe] }));
  /* categoria pentru ce nu e în listă */
  const VOC_B = /(?:^|\s)(?:bautur[ai]|alcool|spritz|sirop|punch|sangria|kombucha|smoothie|milkshake|cappuccino|espresso|latte|ciocolata calda|bitter|absint)(?=\s|$)/, VOC_M = /(?:^|\s)(?:salat\w*|sos\w*|tart[ae]|tartine|bruschet\w*|crema|creme|budinca|omleta|musaca|ardei|rulad\w*|chiftel\w*|parjoale|perisoare|legum\w*|fruct\w*|carn\w*|condimente|ghimbir|scortisoara|patrunjel|marar|leustean|telina|sfecla|conopida|broccoli|dovle\w*|linte|naut|mazare|cereale|iaurt|faina|malai|drojdie|cacao|vanilie|menta|guma|rahat|halva|nuga|alune|smochine|curmale|cocos|mancare|gustari)(?=\s|$)/,
    VOC_A = /(?:^|\s)(?:box[ae]|lumin\w*|muzica|joc\w*|carti|table|rummy|remi|sah|petarde|pocnitori|lumanar\w*|decor\w*|paie|tacamuri|furculit\w*|cutit\w*|lingur\w*|foli[ei]|saci|prosoap\w*|prosop|hartie|detergent|burete|bricheta|chibrit\w*|tigari|scaun\w*|mese|masa|patur\w*|perna|perne|saltea|saltele|lemne|microfon|karaoke|prelungitor\w*|papuci|costum\w*|cort|gratarul|scobitori|tirbuson|desfacator|narghilea|proiector|baterii|aparat|cadou\w*|coif\w*|masti|ghirland\w*|brad|sanie|sanii|frapiera|gheata|apa oxigenata|medicamente|plasturi)(?=\s|$)/;

  const NR = { o: 1, un: 1, una: 1, unu: 1, doi: 2, doua: 2, trei: 3, patru: 4, cinci: 5, sase: 6, sapte: 7, opt: 8, noua: 9, zece: 10, doisprezece: 12, douasprezece: 12, cincisprezece: 15, douazeci: 20, treizeci: 30 };
  const ZEC = '\\d+(?:[.,]\\d+)?', NUM = '(' + ZEC + '|' + Object.keys(NR).join('|') + ')';
  const FEL = [['sticla', 'sticl(?:a|e|ute|uta)|st|peturi?|pet|butelii?'], ['doza', 'doz[ae]|cuti(?:e|i)|conserv[ae]'], ['pahar', 'pahar(?:e|el|ele)?|shot(?:uri|-uri)?|cesti|ceasca|cana|cani'], ['portie', 'porti(?:e|i)|felii?|feli[ei]'], ['punga', 'pung(?:a|i|ute)|pachet(?:e|el|ele)?|plas[ae]'], ['bax', 'bax(?:uri)?'], ['naveta', 'navet(?:a|e)|lazi|lada'], ['buc', 'bucat(?:a|i)|buc|borcan(?:e)?'], ['alta', 'platou(?:ri)?|tav[ai]|caserol[ae]|tablet[ae]|oal[ae]|legatur[ai]|sac(?:i|uri)?(?! (?:de )?(?:gunoi|menaj|dormit))|rol[ae]|set(?:uri)?|cofra(?:j|je|juri)']];
  const VOL = { l: 1, litru: 1, litri: 1, ml: 0.001, cl: 0.01, kg: 1, kile: 1, kil: 1, kilogram: 1, kilograme: 1, kilogr: 1, g: 0.001, gr: 0.001, grame: 0.001 }, GRAM = { g: 1, gr: 1, grame: 1, ml: 1 };
  const num = x => NR[x] || parseFloat(String(x).replace(',', '.')) || 0;
  /* fără diacritice și cu litere mici, dar cu aceeași lungime ca originalul */
  const mic = s => [...s].map(c => { const x = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return x.length === c.length ? x : ' '.repeat(c.length); }).join('');
  const NOTA = /^(?:(?:eu )?(?:sunt |am )?(?:alergi|intoleran|vegetarian|vegan)|(?:eu )?(?:nu |fara |n-)|sa nu |orice|nimic|oricum|ce (?:aveti|vreti|e|se )|mi-e (?:egal|totuna)|(?:mie )?(?:imi )?e (?:ok|bine|egal)|ma adaptez|ma descurc|nu stiu|multumesc|mersi|la multi ani|pup|la fel ca|idem|surprinde|ce are balta|ajung|venim|vin (?:mai tarziu|mai devreme|la ora|pe la|dupa|singur|cu (?:sotia|sotul|copi|iubit|priet|fata|baiat|familia|masina)))/;
  const UMPLU = /^(?:[-–—*•.:!)( ]+|(?:m-?am razgandit|de fapt|scuze|scz|sorry|pardon|am gresit|am (?:schimbat|modificat)(?: lista| parerea)?|in loc de [a-z ]+?(?= (?:vreau|as vrea|prefer) )|prefer|mai adaug[ai]?|adaug[ai]?|mai|(?:imi )?pune(?:ti)?(?:-mi)?|gata|ok|atat|asta e tot|super(?=[\s.!]*$)|salut|buna(?: seara| ziua)?|doar|numai|inca|eu|ca|as|vreau|vrea|vrem|doresc|dori|mi-ar placea|mi ar placea|imi place|imi plac|mi-as dori|sa fie|sa avem|sa iau|sa beau|sa bem|sa mananc|sa mancam|sa|beau|bem|mananc|mancam|(?:eu )?(?:pot|as putea|o sa|voi) (?:sa )?aduc[ea]?|aduc(?:em?)?|vin cu (?=\d|un |o |niste )|niste|ceva de baut|ceva de mancat|de baut|de mancat|mancare|bautura|bauturi|putin[ae]?|multa|mult|multe|cam|vreo|poate|si|te rog|va rog|pt mine|pentru mine|plus|cateva|cativa)(?=[ :,.-]|$)[ :]*)/;

  const SINGUR = new RegExp('^(?:cam |vreo )?' + NUM + '\\s*(?:' + Object.keys(VOL).join('|') + '|' + FEL.map(f => f[1]).join('|') + ')?$');
  function imparte(txt) {
    const L = []; let t = String(txt || '').normalize('NFC').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, ' ').slice(0, 1500).replace(/½/g, '0,5').replace(/(^|[\n,;.])\s*vin\s+[șşs]i\s+(?:eu|noi)(?=[\s,;.!]|$)/gi, '$1 ').replace(/(^|[^a-zăâîșț])(?:una|o|dou[ăa]|trei)[- ](dou[ăa]|trei|patru)(?=\s)/gi, '$1$2').replace(/(^|[^\d.,])\d+\s*(?:-|–|\ssau\s)\s*(\d+)(?=\s*(?:[a-zăâîșț\n,;]|$))/gi, '$1$2').replace(/(^|[\n,;])\s*\d+\s+([a-zăâîșț]+)\s+sau\s+(\d+)(?=\s*(?:[\n,;.]|$))/gi, '$1$3 $2').replace(/(^|\D)1\/2(?!\d)/g, '$10,5').replace(/(^|\n)\s*\d{1,2}[.)]\s+/g, '$1').replace(/(\d)\s*lei\s*\/\s*buc\w*/gi, '$1 lei').replace(/(\d)\s+[șşs]i\s+jum[ăa]tate(?![a-zăâîșț])/gi, '$1,5').replace(/jum[ăa]tate de (?=kg|kil|l\b|litru)/gi, '0,5 ');
    for (let p of t.split(/[;\n•&]+|,(?!\d)|(?<!\d),|\+|\.(?=\s|$)|\s\/\s|[!?]+|\s(?:[șşs]i|plus)\s/i)) {
      p = p.trim(); if (!p) continue; let m = mic(p);
      /* „vin alb, 5 l”: o cantitate singură ține de lucrul dinainte */
      if (L.length && SINGUR.test(m) && !new RegExp('(?:^|\\s)' + NUM + '(?=\\s|$)').test(mic(L[L.length - 1]))) { L[L.length - 1] += ' ' + p; continue; }
      /* „whisky cu cola” sunt două lucruri, „plăcintă cu brânză” e unul */
      const cu = m.indexOf(' cu '); if (cu > 0 && !/placint|cuburi|cafea|ceai|^cu | cu (?:o |un )?(?:nuc|lapte|sare|ceap|zahar|gem|branz|alune|caju|migdale|fruct|usturoi|ulei|stafid|mac |visin|capsun|mere|ciuperc|smantan|maslin|carne|cascaval|ciocolat|rom|miere|piper|frisc|sunc|salam|bacon|ton)/.test(m + ' ') && !gaseste(m, true) && gaseste(m.slice(0, cu)) && gaseste(m.slice(cu + 4))) { L.push(p.slice(0, cu), p.slice(cu + 4)); continue; }
      /* „6 beri 2 cola 10 mici”: fiecare număr începe alt lucru */
      if (new RegExp('^' + NUM + '\\s').test(m)) { const re = new RegExp('\\s(?=\\d+(?:[.,]\\d+)?\\s*(?:(?:kg|l|ml|g|gr)\\s+(?:de\\s+)?)?(?!(?:lei|ron|kg|ml|gr|grame|litri|litru|kile|grade|ani)\\b)[a-z]{3,})', 'g'); let a = 0, x; while ((x = re.exec(m))) { const st = m.slice(a, x.index); if (gaseste(st)) { L.push(p.slice(a, x.index)); a = x.index + 1; } } p = p.slice(a); }
      L.push(p);
    }
    return L;
  }
  /* produsul din text; ce vine după „de” sau „cu” nu e produsul („înghețată de ciocolată”) */
  function gaseste(m, compus) {
    for (const c of CAT) { const x = c.r.exec(m); if (!x) continue; const i = x.index + x[0].length - x[1].length; if (compus) { if (/ cu /.test(x[1])) return { c, i, n: x[1].length }; continue; } if (/(?:^|\s)(?:cu|din|la|pe|in|fara|sau|langa|pentru|pt)\s/.test(m.slice(0, i)) || /[a-z]{3,}\s+de\s+$/.test(m.slice(0, i).replace(new RegExp('\\b(?:' + FEL.map(f => f[1]).join('|') + '|litri?u?|kile|grame|ceva)(?=\\s+de\\s+$)'), ''))) continue; return { c, i, n: x[1].length }; }
    return null;
  }

  /* distanța dintre două cuvinte, ca „ameretto” să fie găsit ca amaretto */
  function dif(a, b) { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const w = [i]; for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = w; } return v[b.length]; }
  const DICT = [...new Set(CAT.map(c => c.t).concat(EXACT.map(x => x[1])).map(mic).filter(x => /^[a-z]{5,}$/.test(x)))];
  function corecteaza(p) {
    let gata = false; return p.replace(/[\p{L}]{5,}/gu, w => { const m = mic(w); if (gata || VOC_B.test(m) || VOC_M.test(m) || VOC_A.test(m)) return w; const x = DICT.filter(d => d[0] === m[0] && Math.abs(d.length - m.length) < 3).map(d => [dif(m, d), d]).sort((a, b) => a[0] - b[0])[0]; if (!x || !x[0] || x[0] > (m.length > 7 ? 2 : 1)) return w; gata = true; return x[1]; });
  }
  const MARCI = /(^|\s)(heineken|ursus|timi[sșş]oreana|ciuc|stella|tuborg|carlsberg|corona|peroni|becks?|staropramen|silva|bucegi|bergenbier|jack|daniel'?s?|jameson|chivas|ballantine'?s?|johnn?(?:y|ie)|walker|absolut|finlandia|smirnoff|stalinskaya|bombay|beefeater|gordon'?s?|bacardi|havana|club|captain|morgan|somersby|strongbow|borsec|dorna|lays|pringles|cotnari|milka|recas|purcari)(?=\s|$)/gi;
  const LEG = /^(?:de|din|la|cu|sau|fara|si|pt|pentru|in)$/, FARA = /miez|noapt|revelion|petrecer|seara|toti|toata|persoan|rece|reci|bun|orice|ceva|mare|mari|daca|poate|multumesc/;

  /* un singur lucru: { t, c, n, aprox, extra, pret, um, nu, fam } sau { nota }; um și nu = măsura și cât a scris omul */
  function unul(p, iar) {
    let m = mic(p), k; const sterge = (i, n) => { m = m.slice(0, i) + ' '.repeat(n) + m.slice(i + n); }, umplutura = () => { for (;;) { const i = m.search(/\S/); if (i < 0) return; const u = UMPLU.exec(m.slice(i)); if (!u || !u[0]) return; sterge(i, u[0].length); } };
    umplutura(); if (NOTA.test(m.trim())) return { nota: p.trim() }; if (!/[a-z0-9]/.test(m)) return null;
    let pret = 0; if ((k = new RegExp('(?:(?:la|de|cam|aprox|=|-|\\()\\s*)*(' + ZEC + ')\\s*(?:de )?(?:lei|ron)(?![a-z])\\)?').exec(m))) { pret = num(k[1]); sterge(k.index, k[0].length); }
    m = m.replace(/7 ?up(?![a-z])/g, x => 'fanta'.slice(0, x.length).padEnd(x.length)).replace(/0[.,]0 ?%?|0 ?%|\d+ ?%/g, x => ' '.repeat(x.length));
    const zero = /ber[ei]/.test(m) && /0[.,]0|0 ?%|fara alcool/.test(mic(p));
    let vol = 0, gram = false, masa = false, n = 0, fel = '', cuv = ''; const orig = p.normalize('NFC'); let buc = []; const tine = (i, l) => buc.push([i, orig.slice(i, i + l).trim()]);
    if ((k = new RegExp('(?:^|[^a-z0-9.,])' + '(' + ZEC + '|un|o|doi|doua|trei|patru|cinci|zece|jumatate(?: de)?)' + '\\s*(?:de )?(' + Object.keys(VOL).sort((a, b) => b.length - a.length).join('|') + ')(?![a-z])').exec(m))) { vol = (/^jum/.test(k[1]) ? 0.5 : num(k[1])) * VOL[k[2]]; gram = !!GRAM[k[2]]; masa = /^[kg]/.test(k[2]); const plin = k[0].search(/\S/); tine(k.index + plin, k[0].length - plin); sterge(k.index + plin, k[0].length - plin); }
    const gol = m; for (const [f, re] of FEL) if ((k = new RegExp('(?:^|[^a-z0-9.,])(?:' + NUM + '\\s*(?:x\\s*)?)?(?:de\\s+)?(' + re + ')(?![a-z])').exec(m))) { fel = f; cuv = k[2]; if (k[1]) n = num(k[1]); tine(k.index, k[0].length); sterge(k.index, k[0].length); break; }
    if (!n && (k = new RegExp('(?:^|[^a-z0-9.,])(?:x\\s*)?' + NUM + '(?:\\s*(?:x|\\*))?(?![a-z0-9])').exec(m))) { n = num(k[1]); tine(k.index, k[0].length); sterge(k.index, k[0].length); }
    if (!/[a-z]{2}/.test(m.replace(/(?:^|\s)(?:de|la|cu|rece|reci|mare|mari)(?=\s|$)/g, ''))) { m = gol; fel = cuv = ''; buc = buc.filter(() => vol); const y = new RegExp('(?:^|\\s)' + NUM + '(?=\\s)').exec(m); if (y) { n = num(y[1]); buc.push([y.index, orig.slice(y.index, y.index + y[0].length).trim()]); sterge(y.index, y[0].length); } } // „20 pahare”, „un platou”
    if (fel) m = m.replace(/(?:^|\s)(?:mare|mari|mica|mici|mic|plina|pline) de(?=\s)/, x => ' '.repeat(x.length)); umplutura(); n = Math.min(500, n); vol = Math.min(500, vol);
    const B2 = buc.sort((a, b) => a[0] - b[0]).map(x => x[1].replace(/^(?:de|la)\s+/i, '')), scris = B2.length > 1 ? B2.join(' x ').replace(/(\d)\s*x\s*x\s*/g, '$1 x ') : B2[0] || '';
    const g = gaseste(m), c = g && (zero && g.c.t === 'Bere' ? CAT[0] : g.c), lit = [...orig].join('').split(''), bucata = (a, b) => lit.slice(a, b).map((x, j) => m[a + j] === ' ' || m[a + j] === undefined ? ' ' : x).join('').replace(/[()"„”*]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!c && !iar) { const p2 = corecteaza(p); if (p2 !== p) { const x = unul(p2, true); if (x && x.c) return x; } }
    const masura = cuv ? MASURI.find(x => x.r.test(cuv)) : null; let um = null, fam = '', nu = n || 1; const aprox = !n && !vol && !fel;
    if (vol && masa && !(fel && n && !gram)) { um = KG; fam = 'kg'; nu = vol * (n && (fel || gram) ? n : 1); } else if (masura) { um = masura.um; fam = masura.f; } else if (vol && !masa) { um = ['l', 'l']; fam = 'l'; nu = vol * (n || 1); }
    if (!c) {
      let t = bucata(0).replace(/^(?:\s|de\s|la\s|[-–:.*(/])+|(?:\s|\sde|\sla|\scu|[-–:.*(/])+$/gi, '').trim().slice(0, 80); if (new RegExp('^' + NUM + '$').test(mic(t))) t = ''; if (!/[a-z]{2}/.test(mic(t))) return null;
      const w = mic(t), s = VOC_A.test(w) ? A : VOC_B.test(w) ? B : VOC_M.test(w) ? M : /^(?:sticla|doza|pahar|l)$/.test(fam) ? B : fam === 'kg' || /^(?:punga|platou|borcan|tava|caserola|tableta|oala|legatura|conserva)$/.test(fam) || masura && /^(?:porti|feli)/.test(cuv) ? M : 'Alte dorințe';
      return { t: t[0].toUpperCase() + t.slice(1), s, n: nu, nu, um, fam, gram, aprox, pret, extra: '', scris };
    }
    /* numele exact, apoi felul: „de casă”, „Heineken”, „de vanilie”, „demisec” */
    const marca = m.slice(g.i, g.i + g.n), ex = c === CAT[0] ? null : EXACT.find(x => x[0].test(marca)), titlu = mic(c.t).split(/[^a-z]+/).filter(w => w.length > 2), t = ex ? ex[1] : c.t; let din = '', fan = /^fant?$/.test(marca);
    if (!ex && c !== CAT[0] && !/^Apă (?:minerală|tonică)|^Gin tonic|^Sos|^Popcorn/.test(c.t)) { const W = bucata(g.i, g.i + g.n).split(' '), str = W.filter(w => { const x = mic(w); return !LEG.test(x) && !titlu.some(y => y.slice(0, 3) === x.slice(0, 3) || dif(x, y) < 3 && x[0] === y[0]) && !/^(?:doz|sticl)/.test(x); }); if (str.length) din = str.length === W.length ? W.map(w => w[0].toUpperCase() + w.slice(1)).join(' ') : W.slice(W.indexOf(str[0]) - (LEG.test(mic(W[W.indexOf(str[0]) - 1] || '')) ? 1 : 0)).join(' '); }
    if (/^Apă minerală$/.test(c.t) && !/^(?:ap|min)/.test(marca)) din = bucata(g.i, g.i + g.n).replace(/^./, x => x.toUpperCase());
    const ina = bucata(0, g.i).replace(/(?:^|\s)(?:de|la|cu|din|un|o)(?=\s|$)/gi, ' ').replace(/[-–:.,/=]+/g, ' ').trim(), dupa = bucata(g.i + g.n).replace(/^[-–:.,/=\s]+|[-–:.,/=\s]+$/g, '').replace(/^(?:de\s+)+(?=de\s)/i, '').replace(/(?:(?:^|\s)(?:de|la|cu|din|sau|si|în|in|pt|pentru))+$/i, '').replace(/^casa$/i, 'casă').replace(/^cas[ăa]$/i, 'de casă').replace(/^de casa$/i, 'de casă');
    let extra = [din, ina, dupa].filter(x => x && !FARA.test(mic(x)) && !/^(?:pentru|pt|sau|sa|ca|in|daca) /.test(mic(x) + ' ') && x.split(' ').length < 5 && /[a-z]{2}/.test(mic(x)) && !/^(?:ul|uri|le|ei|lor)$/.test(mic(x))).join(' '); if (zero) extra = extra.replace(/f[ăa]r[ăa] alcool/i, '').trim(); if (fan) extra = ''; extra = extra.replace(MARCI, (x, a, w) => a + w[0].toUpperCase() + w.slice(1).toLowerCase()); extra = extra.replace(/^(?:prajiti|prăjiti|prajiți)$/i, 'prăjiți');
    const una = fel === 'buc' || !fel || fel === 'alta' ? (c.intreg && (n || fel) && !/feli/.test(mic(p)) ? c.intreg : 1) : c[fel] || (fel === 'naveta' ? c.bax : 0) || 1; let q, lit2 = false;
    if (c.s === B && /^(?:sticl|st$|pet|butel)/.test(cuv) || c.s !== B && fel && !vol) q = (n || 1) * una; else if (vol && c.b) { q = vol / c.b * (n && (fel || gram || c.s === B) ? n : 1); lit2 = true; } else q = n ? n * una : fel ? una : c.d;
    if (c.s === B && fam !== 'kg' && c.um === STICLE) {
      /* sticla de cât a scris el: „2 cola de 2 l”, „1 sticlă de rom de 1 l”; altfel litrii și paharele se fac sticle */
      const mic1 = vol && !masa && vol <= 2.5 && (n || /^(?:0\.5|0\.7|0\.75|1|1\.5|2|2\.5)$/.test(String(Math.round(vol * 100) / 100))); if (/^(?:doza|cutie|conserva)$/.test(fam) && !vol) { um = ['doză', 'doze']; fam = 'doza'; } else if (mic1) { fam = 'sticla@' + vol; um = STICLE.map(x => x + ' de ' + fmt(vol) + ' l'); nu = n || 1; q = vol / c.b * nu; } else if (/^(?:punga|borcan|cutie)$/.test(fam)) nu = n || 1; else { um = null; fam = ''; nu = q; }
    } else if (!um && n && c.um === PORTII && c.s === M && !/^(?:Salat|Ciorb|Paste|Piure|Legume|Fasole|Pilaf|Humus|Guaca|Tiram|Lasag|Aperit|Tocăn|Pift|Mămăl)/.test(t)) um = BUC;
    if (um && fam !== 'kg' && um[0] === c.um[0]) { um = null; fam = ''; } if (c.um === KG && fam === 'kg') { um = null; fam = ''; q = nu; } if (c.intreg && n && !um && !fel) um = BUC; if (um && um[0] === 'bucată' && c.um === BUC) um = null;
    if (!um) nu = q; return { t, c, s: c.s, n: q, nu, um, fam, gram, litri: !!(lit2 || aprox || fel === 'pahar' || fel === 'bax'), aprox, pret, extra: extra.slice(0, 60), scris };
  }
  const dupaNume = t => CAT.find(c => c.t === t);
  /* gin tonicul se cumpără ca gin și apă tonică: 50 ml și 150 ml la pahar */
  const desparte = txt => imparte(txt).map(x => unul(x)).filter(Boolean).flatMap(x => x.t !== 'Gin tonic' ? [x] : [['Gin', 0.05 / 0.7], ['Apă tonică', 0.15]].map(([t, q]) => Object.assign({}, x, { t, c: dupaNume(t), n: x.n * q, nu: x.n * q, um: null, fam: '', extra: '', litri: true })));

  const cheie = t => mic(t).replace(/ facut[ae]?.*$/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => !LEG.test(w)).map(w => w.length > 3 ? w.replace(/[aeiu]+$/, '') : w).join(' ');
  /* cheia: produsul, plus felul lui; „bere” și „bere Heineken” sunt rânduri diferite, fiindcă se cumpără altfel */
  const baza = x => x.c ? x.t : '?' + cheie(x.t), cheiaLui = x => baza(x) + (x.extra ? '|' + cheie(x.extra) : '');
  /* cheia unui lucru scris de mână, ca să-l pot lega de ce cer oamenii */
  const cheia = t => { const x = desparte(t)[0]; return !x || x.nota ? '' : cheiaLui(x); };
  /* rs = [{ Nume, Nota }]; întoarce lucrurile adunate și ce e doar de ținut minte. Kilogramele nu se amestecă cu bucățile: au alt preț, deci alt rând */
  function aduna(rs, camp) {
    const G = new Map(), note = [], ord = [B, M, A, 'Alte dorințe'], T = [], F = new Map();
    for (const r of rs) for (const x of desparte(r[camp || 'Nota'])) { if (x.nota) { note.push({ nume: r.Nume, text: x.nota }); continue; } x.baza = baza(x); x.cheie = cheiaLui(x); if (x.s === B && x.fam !== 'kg' && x.c) x.rand = ''; else x.rand = x.fam; T.push([r, x]); if (!x.aprox) { if (!F.has(x.cheie)) F.set(x.cheie, []); if (!F.get(x.cheie).includes(x.rand)) F.get(x.cheie).push(x.rand); } }
    for (const [r, x] of T) {
      const f = F.get(x.cheie) || [''], rand = x.aprox ? f[0] : x.rand, k = x.cheie + (camp || rand === f[0] ? '' : '#' + rand), g = G.get(k) || { k, b: x.baza, t: x.t, extra: x.extra, s: x.s, c: x.c || null, n: 0, sigur: 0, deSocotit: 0, scris: 0, aprox: false, cine: [], brut: [], L: [] };
      g.n += x.n; g.L.push(x); if (!x.aprox || !x.c) g.sigur += x.n; if (x.scris) g.brut.push(x.scris); if (x.pret) g.scris += x.pret; else g.deSocotit += x.n; g.aprox = g.aprox || x.aprox;
      if (!g.cine.some(y => y.nume === r.Nume)) g.cine.push({ nume: r.Nume }); G.set(k, g);
    }
    const poz = g => g.c ? CAT.indexOf(g.c) : 999; return { L: [...G.values()].sort((a, b) => ord.indexOf(a.s) - ord.indexOf(b.s) || poz(a) - poz(b) || a.t.localeCompare(b.t) || a.extra.localeCompare(b.extra)), note };
  }
  const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
  /* cât scriem în listă: în măsura scrisă de oameni; sticlele, pungile și bucățile sunt întregi. Fără cantitate la un obiect („boxă”) nu scriem nimic */
  function cat(g) {
    const L = g.L || [], sigure = L.filter(x => !x.aprox), parte = g.n > 0 && g.rest >= 0 ? g.rest / g.n : 1, ap = g.aprox ? '≈ ' : ''; if (L.length && !sigure.length && /^Alte/.test(g.s)) return '';
    const egal = sigure.length > 0 && sigure.every(x => (x.um ? x.um[0] : '') === (sigure[0].um ? sigure[0].um[0] : '') || x.fam === 'punga' && sigure[0].fam === 'punga'), mix = L.length > sigure.length, um = egal && sigure[0].um || (g.t === 'Platou' ? ['platou', 'platouri'] : g.c ? g.c.um : g.s === B ? STICLE : !sigure.length ? PORTII : BUC), kg = um === KG || um[0] === 'l';
    const dela = x => !x.aprox ? x.nu : um === KG ? x.n * (g.c && g.c.b || 1) : g.c && um[0] !== g.c.um[0] ? (g.c.intreg ? x.n / g.c.intreg : 1) : x.n, tot = (L.length ? L.reduce((a, x) => a + (egal ? dela(x) : x.n), 0) : g.n) * parte;
    const n = kg ? mix ? Math.max(0.5, Math.ceil(tot * 2 - 1e-6) / 2) : Math.max(0.01, Math.round(tot * 100) / 100) : Math.max(1, Math.ceil(tot - 1e-6)), z = n % 100;
    if (um === KG && n < 1 && L.length && sigure.every(x => x.gram)) return ap + fmt(n * 1000) + ' g';
    return ap + fmt(n) + ' ' + (n === 1 ? um[0] : (n >= 20 && (z === 0 || z > 19) && !kg && (g.c || g.L) ? 'de ' : '') + um[1]) + (g.c && g.c.mar && um === g.c.um && (!L.length || L.some(x => x.litri || x.fam)) ? ' de ' + g.c.mar : '');
  }
  /* ce vine de acasă rămâne cum a scris omul: „5 l”, „o sticlă”; numerele goale se adună */
  const cumAScris = L => { const goale = L.filter(x => num(mic(x)) && /^(?:\d+(?:[.,]\d+)?|[a-z]+)$/.test(mic(x))), rest = L.filter(x => !goale.includes(x)); return [...(goale.length ? [fmt(goale.reduce((a, x) => a + num(mic(x)), 0)) + ' buc'] : []), ...rest].join(' + '); };
  const cine = g => g.cine.map(x => x.nume).join(', ');
  /* felul scris de om stă lângă produs: „Vin alb de casă”, „Bere Heineken” */
  const nume = g => g.t + (g.extra ? ' ' + g.extra : '');

  /* prețul din magazine pentru o cantitate dintr-un produs */
  function pret(Calc, dupa, oferte, s, azi, id, q) {
    const p = dupa[id]; if (!p || q <= 0) return null; if (p.Unitate === 'buc') q = Math.ceil(q - 1e-6);
    const x = Calc.lista([Object.assign({}, p, { CantitateManuala: q, Stare: '', PretPlatit: '', Sters: '', OfertaAleasa: '' })], oferte, s, azi)[0]; return x && x.ales ? { bani: Calc.r2(x.cost + x.sgr), o: x.ales.o } : null;
  }
  function socoteste(Calc, rs, produse, oferte, s, azi, oameni) {
    const dupa = {}; produse.forEach(p => { dupa[p.ID] = p; }); const P = (id, q) => pret(Calc, dupa, oferte, s, azi, id, q), r2 = Calc.r2, { L, note } = aduna(rs), AC = aduna(rs, 'Aduce').L;
    /* ce vine de acasă se scade din ce cumpărăm, dar numai dacă scrie cât și e același lucru: vinul alb de casă ține loc de vin alb, nu de „vin” */
    const ram = AC.map(a => ({ a, n: a.sigur })), la = (a, g, fix) => a.b === g.b && (fix ? a.extra === g.extra : !g.extra) && (g.c || (a.L[0].fam === g.L[0].fam));
    for (const g of L) { g.rest = Math.max(0, g.n); for (const egal of [true, false]) for (const r of ram) if (r.n > 0 && g.rest > 0 && la(r.a, g, egal)) { const m = Math.min(r.n, g.rest); r.n -= m; g.rest -= m; } if (g.rest < 1e-6) g.rest = 0; }
    const acoperit = L.filter(g => !g.rest), acasa = AC.map(a => ({ k: a.k, b: a.b, t: nume(a), cat: cumAScris(a.brut), cine: cine(a) }));
    const unde = o => o ? { m: o.Magazin, link: /^https:/.test(o.Link || '') ? o.Link : '' } : null;
    const R = L.filter(g => g.rest).map(g => {
      let bani = g.scris, ok = !g.deSocotit, o = null;
      if (g.c && g.deSocotit > 0) { const x = g.c.din.map(([id, q]) => P(id, q * Math.min(g.deSocotit, g.rest))); ok = x.every(Boolean); if (ok) { bani += x.reduce((a, y) => a + y.bani, 0); if (x.length === 1) o = x[0].o; else o = { Magazin: [...new Set(x.map(y => y.o.Magazin))].join(', ') }; } }
      return { k: g.k, s: g.s, t: nume(g), cat: cat(g), cine: cine(g), unde: unde(o), bani: ok || g.scris ? r2(bani) : null };
    });
    const oam = [...new Set(rs.map(r => r.Nume))]; return { R, acasa, acoperit: acoperit.length, note, tot: r2(R.reduce((a, x) => a + (x.bani || 0), 0)), fara: R.filter(x => x.bani == null).length, scris: oam.length, oameni };
  }
  return { desparte, cheia, aduna, socoteste, cat, cine, nume, mic, CAT };
});
