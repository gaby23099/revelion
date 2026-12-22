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
    { s: B, t: 'Prosecco sau șampanie', re: 'pross?ecc?o|sampani[ei]|spumante?|vin spumant', um: STICLE, din: [['spumant', 0.75]], b: 0.75, d: 0.5, pahar: 0.2, bax: 6 },
    { s: B, t: 'Gin tonic', re: 'gin(?:uri)? ?(?:cu |and |n )?(?:apa )?tonic[ae]?', um: ['pahar', 'pahare'], din: [['gin', 0.05], ['tonica', 0.15]], b: 0.2, d: 3, pahar: 1, sticla: 14 },
    T('Whisky', 'whisk(?:e)?y(?:-?uri|-?ul)?|wisk[iy]|wiskey|whiski|viski|jack(?: daniel\'?s?)?|jameson|chivas|ballantine\'?s?|johnn?(?:y|ie) walker|bourbon', 'whisky'),
    T('Vodcă', 'vo[dt][ck]a|vo[dt][ck]i|absolut|finlandia|smirnoff|stalinskaya', 'vodka'),
    T('Gin', 'gin(?:uri)?|bombay|beefeater|gordon\'?s?', 'gin'),
    ...[['Rom', 'rom(?:uri)?|bacardi|havana(?: club)?|captain morgan'], ['Tequila', 'tequil(?:a|le)|tekila'], ['Coniac', 'coniac(?:uri)?|cognac|brandy|vinars|metaxa'], ['Țuică sau palincă', 'tuic(?:a|i)|palinc(?:a|i)|horinca|jinars|rachiu'], ['Aperol', 'aperol(?: spritz)?|campari|martini|vermut']].map(([t, re]) => T(t, re, '', { din: [] })),
    { s: B, t: 'Energizant', re: 'energizante?|red ?bull|monster|hell', um: STICLE, din: [], b: 0.25, d: 1, bax: 24 }, { s: B, t: 'Cidru', re: 'cidru|somersby|strongbow', um: STICLE, din: [], b: 0.5, d: 2, bax: 24 },
    T('Lichior', 'lichior(?:uri)?|j(?:a|ae)ger(?:meister)?|bailey\'?s', 'lichior'),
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
    { s: M, t: 'Carne la grătar', re: 'ceaf[ae](?: de porc)?|gratare?|fripturi?c?a?|carne|porc|cotlet(?:e)?', um: PORTII, din: [['ceafa', 0.25]], b: 0.25, d: 1 },
    { s: M, t: 'Sarmale', re: 'sarmal(?:e|ute|a)', um: BUC, din: [['tocata', 0.03], ['varza-murata', 0.055], ['orez', 0.0055], ['afumatura', 0.01]], b: 0.1, d: 4, portie: 4 },
    { s: M, t: 'Salată de boeuf', re: '(?:salat[ae] )?(?:de )?(?:boeuf|beuf|bouef|biof|bof|beof)', um: PORTII, din: [['piept-pui', 0.04], ['cartofi', 0.08], ['morcovi', 0.05], ['mazare', 0.03], ['murati', 0.03], ['maioneza', 0.045]], b: 0.25, d: 1 },
    { s: M, t: 'Salată de vinete', re: '(?:salat[ae] )?(?:de )?vinete', um: PORTII, din: [['vinete', 0.1]], b: 0.1, d: 1 },
    { s: M, t: 'Salată de icre', re: '(?:salat[ae] )?(?:de )?icre', um: PORTII, din: [['icre', 0.07]], b: 0.07, d: 1 },
    { s: M, t: 'Jumări', re: 'jumari', um: PORTII, din: [['jumari', 0.05]], b: 0.05, d: 1 },
    { s: M, t: 'Mezeluri', re: 'mezeluri|salam(?:uri)?|sunca|sunculita|prosciutto|muschi file|platou(?:ri)?(?: rece| reci)?', um: PORTII, din: [['salam', 0.05], ['sunca', 0.05]], b: 0.1, d: 1 },
    { s: M, t: 'Brânzeturi', re: 'branz(?:a|eturi|ica)|cascaval(?:uri)?|telemea', um: PORTII, din: [['cascaval', 0.05], ['telemea', 0.05]], b: 0.1, d: 1 },
    { s: M, t: 'Cartofi', re: 'cartof(?:i|iori)?(?: (?:prajiti|la cuptor|copti|natur|wedges))?|piure', um: PORTII, din: [['cartofi', 0.3]], b: 0.3, d: 1 },
    { s: M, t: 'Ciorbă', re: 'ciorb(?:a|ita)|sup[ae]', um: PORTII, din: [['pui-ciorba', 0.12], ['morcovi', 0.05], ['telina', 0.03], ['bors', 0.06], ['smantana', 0.04]], b: 0.4, d: 1 },
    { s: M, t: 'Plăcinte cu brânză', re: 'placint(?:a|e|ele)(?: cu branza)?', um: PORTII, din: [['placinta', 0.12]], b: 0.12, d: 1 },
    { s: M, t: 'Murături', re: 'muraturi|murati|castraveti murati|gogosari', um: PORTII, din: [['murati', 0.1]], b: 0.1, d: 1 },
    { s: M, t: 'Măsline', re: 'masline', um: PORTII, din: [['masline', 0.05]], b: 0.05, d: 1 },
    { s: M, t: 'Ciuperci', re: 'ciuperc(?:i|ute)', um: PORTII, din: [['ciuperci', 0.2]], b: 0.2, d: 1 },
    { s: M, t: 'Pâine', re: 'pain(?:e|i|ici)|bagheta|baghete|chifl(?:a|e)', um: BUC, din: [['paine', 0.5]], b: 0.5, d: 0.5, portie: 0.3 },
    { s: M, t: 'Ouă', re: 'oua(?: umplute)?|ou', um: ['ou', 'ouă'], din: [['oua', 1]], b: 0, d: 2, portie: 2 },
    { s: M, t: 'Chipsuri', re: 'chips(?:uri)?|lays|pringles|snacks?(?:-?uri)?|rontaieli|ceva de rontait', um: PUNGI, din: [['chipsuri', 0.125]], b: 0.125, d: 1, portie: 0.5 },
    { s: M, t: 'Alune', re: 'alune|arahide|alunite', um: PUNGI, din: [['arahide', 0.15]], b: 0.15, d: 0.5, portie: 0.3 },
    { s: M, t: 'Fistic', re: 'fistic', um: PUNGI, din: [['fistic', 0.1]], b: 0.1, d: 0.5, portie: 0.5 },
    { s: M, t: 'Popcorn', re: 'popcorn|floricele', um: PUNGI, din: [['popcorn', 0.09]], b: 0.09, d: 0.5, portie: 0.5 },
    { s: M, t: 'Covrigei și sărățele', re: 'covrig(?:ei|i)|saratele|sticksuri', um: PUNGI, din: [['covrigei', 0.1]], b: 0.1, d: 0.5, portie: 0.5 },
    { s: M, t: 'Tort', re: 'tort(?:uri)?', um: ['felie', 'felii'], din: [['tort', 0.12]], b: 0.12, d: 1, intreg: 10 },
    { s: M, t: 'Cozonac', re: 'cozonac(?:i|ei)?', um: BUC, din: [['cozonac', 0.5]], b: 0.5, d: 0.25, portie: 0.25 },
    { s: M, t: 'Fursecuri', re: 'fursecuri|biscuiti|dulciuri|ceva dulce|prajitur(?:a|i|ele)|desert(?:uri)?', um: PORTII, din: [['fursecuri', 0.1]], b: 0.1, d: 1 },
    { s: M, t: 'Ciocolată și praline', re: 'ciocolat(?:a|e)|praline|bomboane', um: PORTII, din: [['praline', 0.06]], b: 0.06, d: 1 },
    { s: M, t: 'Fructe', re: 'fructe|mandarine|clementine', um: PORTII, din: [['mandarine', 0.3]], b: 0.3, d: 1 },
    ...[['Portocale', 'portocale?', 'portocale', 0.2], ['Banane', 'banan[ae]', 'banane', 0.18], ['Mere', 'mere|mar', 'mere', 0.18], ['Lămâi', 'lamai(?:e)?|lime', 'lamai', 0.15], ['Roșii', 'rosii', 'rosii', 0.1], ['Castraveți', 'castravet(?:i|e)', 'castraveti', 0.2], ['Ardei', 'ardei', 'ardei', 0.15]].map(([t, re, id, kg]) => ({ s: M, t, re, um: BUC, din: [[id, kg]], b: kg, d: 1, punga: 5 })),
    { s: M, t: 'Struguri', re: 'struguri', um: PORTII, din: [['struguri', 0.2]], b: 0.2, d: 1 },
    { s: M, t: 'Ananas', re: 'ananas(?:i)?', um: BUC, din: [['ananas', 1]], b: 0, d: 0.25, portie: 0.25 },
    ...[['Smântână', 'smantana', 'smantana'], ['Muștar', 'mustar', 'mustar'], ['Ketchup', 'ketchup|chechiup', 'ketchup'], ['Maioneză', 'maioneza', 'maioneza'], ['Hrean', 'hrean', 'hrean']].map(([t, re, id]) => ({ s: M, t, re, um: ['borcan', 'borcane'], din: [[id, 0.3]], b: 0.3, d: 0.2, sticla: 1, portie: 0.15 })),

    ...[['Pizza', 'pizz(?:a|e)', BUC], ['Tiramisu', 'tiramisu', PORTII], ['Înghețată', 'inghetat(?:a|e)', PORTII], ['Clătite', 'clatit(?:e|a)', BUC, 2], ['Slănină', 'slanin(?:a|uta)', PORTII], ['Ceapă', 'ceap(?:a|e)', BUC], ['Usturoi', 'usturoi', BUC], ['Zacuscă', 'zacusc(?:a|e)', ['borcan', 'borcane']], ['Șnițele', 'snitel(?:e|ul|uri)?', BUC, 2], ['Coaste', 'coast(?:e|a)', PORTII], ['Pește', 'pest(?:e|i)|somon|pastrav|crap', PORTII], ['Paste', 'paste|macaroane|spaghete', PORTII], ['Salată', 'salat(?:a|e)', PORTII], ['Legume la grătar', 'legume', PORTII], ['Mămăligă', 'mamalig(?:a|uta)', PORTII], ['Popcorn', 'pop corn', PUNGI]].map(([t, re, um, d]) => ({ s: M, t, re, um, din: [], b: um === PORTII ? 0.2 : 0, d: d || 1 })),
    { s: A, t: 'Artificii', re: 'artificii|stelute', um: BUC, din: [['artificii', 1]], b: 0, d: 2 }, { s: A, t: 'Confetti', re: 'confetti', um: BUC, din: [['confetti', 1]], b: 0, d: 1 }, { s: A, t: 'Baloane', re: 'baloane', um: BUC, din: [['baloane', 1]], b: 0, d: 10 },
    { s: A, t: 'Farfurii', re: 'farfurii', um: BUC, din: [['farfurii', 1]], b: 0, d: 3 }, { s: A, t: 'Pahare', re: 'pahare', um: BUC, din: [['pahare', 1]], b: 0, d: 3 }, { s: A, t: 'Șervețele', re: 'servetele', um: BUC, din: [['servetele', 1]], b: 0, d: 10 }, { s: A, t: 'Cărbuni', re: 'carbun(?:i|e)', um: KG, din: [['carbune', 1]], b: 1, d: 3 }, { s: A, t: 'Cărți de joc', re: 'carti(?: de joc)?', um: BUC, din: [['joc', 1]], b: 0, d: 1 }
  ].map(c => Object.assign(c, { r: new RegExp('(?:^|[^a-z0-9])(' + c.re + ')(?![a-z0-9])') }));

  const NR = { o: 1, un: 1, una: 1, unu: 1, doi: 2, doua: 2, trei: 3, patru: 4, cinci: 5, sase: 6, sapte: 7, opt: 8, noua: 9, zece: 10, doisprezece: 12, douasprezece: 12, cincisprezece: 15, douazeci: 20, treizeci: 30 };
  const ZEC = '\\d+(?:[.,]\\d+)?', NUM = '(' + ZEC + '|' + Object.keys(NR).join('|') + ')';
  const FEL = [['sticla', 'sticl(?:a|e|ute|uta)|st'], ['doza', 'doz[ae]|cuti(?:e|i)|conserv[ae]'], ['pahar', 'pahar(?:e|el|ele)?|shot(?:uri|-uri)?|cesti|ceasca|cana|cani'], ['portie', 'porti(?:e|i)|felii?|feli[ei]|platou(?:ri)?'], ['punga', 'pung(?:a|i|ute)|pachet(?:e|el|ele)?|plas[ae]'], ['bax', 'bax(?:uri)?'], ['naveta', 'navet(?:a|e)|lazi|lada'], ['buc', 'bucat(?:a|i)|buc|borcan(?:e)?']];
  const VOL = { l: 1, litru: 1, litri: 1, ml: 0.001, cl: 0.01, kg: 1, kile: 1, kil: 1, kilogram: 1, kilograme: 1, kilogr: 1, g: 0.001, gr: 0.001, grame: 0.001 }, GRAM = { g: 1, gr: 1, grame: 1, ml: 1 };
  const num = x => NR[x] || parseFloat(String(x).replace(',', '.')) || 0;
  /* fără diacritice și cu litere mici, dar cu aceeași lungime ca originalul */
  const mic = s => [...s].map(c => { const x = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return x.length === c.length ? x : ' '.repeat(c.length); }).join('');
  const NOTA = /^(?:(?:eu )?(?:sunt |am )?(?:alergi|intoleran|vegetarian|vegan)|(?:eu )?(?:nu |fara |n-)|sa nu |orice|nimic|oricum|ce (?:aveti|vreti|e|se )|mi-e (?:egal|totuna)|(?:mie )?(?:imi )?e (?:ok|bine|egal)|ma adaptez|ma descurc|nu stiu|multumesc|mersi|la multi ani|pup|la fel ca|idem|surprinde|ce are balta|ajung|venim|vin (?:mai tarziu|mai devreme|la ora|pe la|dupa|singur|cu (?:sotia|sotul|copi|iubit|priet|fata|baiat|familia|masina)))/;
  const UMPLU = /^(?:[-–—*•.:!)( ]+|(?:m-?am razgandit|de fapt|scuze|scz|sorry|pardon|am gresit|am (?:schimbat|modificat)(?: lista| parerea)?|in loc de [a-z ]+?(?= (?:vreau|as vrea|prefer) )|prefer|mai adaug[ai]?|adaug[ai]?|mai|(?:imi )?pune(?:ti)?(?:-mi)?|gata|ok|atat|asta e tot|super(?=[\s.!]*$)|salut|buna(?: seara| ziua)?|doar|numai|inca|eu|ca|as|vreau|vrea|vrem|doresc|dori|mi-ar placea|mi ar placea|imi place|imi plac|mi-as dori|sa fie|sa avem|sa iau|sa beau|sa bem|sa mananc|sa mancam|sa|beau|bem|mananc|mancam|(?:eu )?(?:pot|as putea|o sa|voi) (?:sa )?aduc[ea]?|aducem?|vin cu (?=\d|un |o |niste )|niste|ceva de baut|ceva de mancat|de baut|de mancat|mancare|bautura|bauturi|putin[ae]?|multa|mult|multe|cam|vreo|poate|si|te rog|va rog|pt mine|pentru mine|plus|cateva|cativa)(?=[ :,.-]|$)[ :]*)/;

  const SINGUR = new RegExp('^(?:cam |vreo )?' + NUM + '\\s*(?:' + Object.keys(VOL).join('|') + '|' + FEL.map(f => f[1]).join('|') + ')?$');
  function imparte(txt) {
    const L = []; let t = String(txt || '').normalize('NFC').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, ' ').slice(0, 1500).replace(/½/g, '0,5').replace(/(^|[\n,;.])\s*vin\s+[șşs]i\s+(?:eu|noi)(?=[\s,;.!]|$)/gi, '$1 ').replace(/(^|[^a-zăâîșț])(?:una|o|dou[ăa]|trei)[- ](dou[ăa]|trei|patru)(?=\s)/gi, '$1$2').replace(/(^|[^\d.,])\d+\s*(?:-|–|\ssau\s)\s*(\d+)(?=\s*(?:[a-zăâîșț\n,;]|$))/gi, '$1$2').replace(/(^|[\n,;])\s*\d+\s+([a-zăâîșț]+)\s+sau\s+(\d+)(?=\s*(?:[\n,;.]|$))/gi, '$1$3 $2').replace(/(^|\D)1\/2(?!\d)/g, '$10,5').replace(/(^|\n)\s*\d{1,2}[.)]\s+/g, '$1').replace(/(\d)\s*lei\s*\/\s*buc\w*/gi, '$1 lei').replace(/(\d)\s+[șşs]i\s+jum[ăa]tate(?![a-zăâîșț])/gi, '$1,5').replace(/jum[ăa]tate de (?=kg|kil|l\b|litru)/gi, '0,5 ');
    for (let p of t.split(/[;\n•&]+|,(?!\d)|(?<!\d),|\+|\.(?=\s|$)|\s\/\s|[!?]+|\s(?:[șşs]i|plus)\s/i)) {
      p = p.trim(); if (!p) continue; let m = mic(p);
      /* „vin alb, 5 l”: o cantitate singură ține de lucrul dinainte */
      if (L.length && SINGUR.test(m) && !new RegExp('(?:^|\\s)' + NUM + '(?=\\s|$)').test(mic(L[L.length - 1]))) { L[L.length - 1] += ' ' + p; continue; }
      /* „whisky cu cola” sunt două lucruri, „plăcintă cu brânză” e unul */
      const cu = m.indexOf(' cu '); if (cu > 0 && !/placint|cuburi|cafea|ceai|^cu /.test(m) && !gaseste(m, true) && gaseste(m.slice(0, cu)) && gaseste(m.slice(cu + 4))) { L.push(p.slice(0, cu), p.slice(cu + 4)); continue; }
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

  /* un singur lucru: { t, c, n, aprox, extra, pret } sau { nota } */
  function unul(p) {
    let m = mic(p), k; const sterge = (i, n) => { m = m.slice(0, i) + ' '.repeat(n) + m.slice(i + n); }, umplutura = () => { for (;;) { const i = m.search(/\S/); if (i < 0) return; const u = UMPLU.exec(m.slice(i)); if (!u || !u[0]) return; sterge(i, u[0].length); } };
    umplutura(); if (NOTA.test(m.trim())) return { nota: p.trim() }; if (!/[a-z0-9]/.test(m)) return null;
    let pret = 0; if ((k = new RegExp('(?:(?:la|de|cam|aprox|=|-|\\()\\s*)*(' + ZEC + ')\\s*(?:de )?(?:lei|ron)(?![a-z])\\)?').exec(m))) { pret = num(k[1]); sterge(k.index, k[0].length); }
    m = m.replace(/7 ?up(?![a-z])/g, x => 'fanta'.slice(0, x.length).padEnd(x.length)).replace(/0[.,]0 ?%?|0 ?%|\d+ ?%/g, x => ' '.repeat(x.length));
    const zero = /ber[ei]/.test(m) && /0[.,]0|0 ?%|fara alcool/.test(mic(p));
    let vol = 0, gram = false, n = 0, fel = ''; const orig = p.normalize('NFC'), buc = [], tine = (i, l) => buc.push([i, orig.slice(i, i + l).trim()]);
    if ((k = new RegExp('(?:^|[^a-z0-9.,])' + '(' + ZEC + '|un|o|doi|doua|trei|jumatate(?: de)?)' + '\\s*(' + Object.keys(VOL).sort((a, b) => b.length - a.length).join('|') + ')(?![a-z])').exec(m))) { vol = (/^jum/.test(k[1]) ? 0.5 : num(k[1])) * VOL[k[2]]; gram = !!GRAM[k[2]]; const plin = k[0].search(/\S/); tine(k.index + plin, k[0].length - plin); sterge(k.index + plin, k[0].length - plin); }
    const gol = m; for (const [f, re] of FEL) if ((k = new RegExp('(?:^|[^a-z0-9.,])(?:' + NUM + '\\s*(?:x\\s*)?)?(?:de\\s+)?(' + re + ')(?![a-z])').exec(m))) { fel = f; if (k[1]) n = num(k[1]); tine(k.index, k[0].length); sterge(k.index, k[0].length); break; }
    if (!n && (k = new RegExp('(?:^|[^a-z0-9.,])(?:x\\s*)?' + NUM + '(?:\\s*(?:x|\\*))?(?![a-z0-9])').exec(m))) { n = num(k[1]); tine(k.index, k[0].length); sterge(k.index, k[0].length); }
    if (!/[a-z]{2}/.test(m.replace(/(?:^|\s)(?:de|la|cu)(?=\s|$)/g, ''))) { m = gol; fel = ''; const y = new RegExp('(?:^|\\s)' + NUM + '(?=\\s)').exec(m); if (y) { n = num(y[1]); sterge(y.index, y[0].length); } } // „20 pahare”
    umplutura(); n = Math.min(500, n); vol = Math.min(500, vol);
    const B2 = buc.sort((a, b) => a[0] - b[0]).map(x => x[1].replace(/^(?:de|la)\s+/i, '')), scris = B2.length > 1 ? B2.join(' x ').replace(/(\d)\s*x\s*x\s*/g, '$1 x ') : B2[0] || '';
    const g = gaseste(m), c = g && (zero && g.c.t === 'Bere' ? CAT[0] : g.c), rest = i => [...p.normalize('NFC')].join('').split('').map((x, j) => m[j] === ' ' || m[j] === undefined ? ' ' : x).join('').replace(/\s+/g, ' ').replace(/^(?:\s|de\s|la\s|[-–:.*(])+|(?:\s|\sde|\sla|\scu|[-–:.*(])+$/gi, '').trim();
    if (!c) { let t = rest().slice(0, 80); if (new RegExp('^' + NUM + '$').test(mic(t))) t = ''; if (!/[a-z]{2}/.test(mic(t))) return null; if (vol) t += ' ' + String(vol).replace('.', ',') + (/\d\s*(?:l|ml|cl|litr)/.test(mic(p)) ? ' l' : ' kg'); return { t: t[0].toUpperCase() + t.slice(1), n: n || 1, aprox: false, pret, extra: '', scris }; }
    const marca = m.slice(g.i, g.i + g.n), tip = c === CAT[0] || mic(c.t).split(/[^a-z]+/).some(w => w.length > 2 && marca.includes(w.slice(0, 3))); if (tip) sterge(g.i, g.n); let extra = rest().replace(/^cas[aăĂ]$/i, 'de casă').replace(/^(?:fara alcool|din|cu|sau)$/i, ''); if (/miez|noapt|revelion|petrecer|seara|toti|toata|persoan|rece|reci|bun|orice|ceva|mare|mari|daca|poate/.test(mic(extra)) || extra.split(' ').length > 3) extra = ''; if (!/[a-z]/.test(mic(extra))) extra = ''; if (zero) extra = extra.replace(/f[ăa]r[ăa] alcool/i, '').trim();
    const una = fel === 'buc' || !fel ? (c.intreg && n && !/feli/.test(mic(p)) ? c.intreg : 1) : c[fel] || (fel === 'naveta' ? c.bax : 0) || 1; let q;
    if (vol && c.b) q = vol / c.b * (n && (fel || gram || c.s === B) ? n : 1); else q = n ? n * una : fel && fel !== 'portie' ? una : c.d;
    return { t: c.t, c, n: q, aprox: !n && !vol && !fel, pret, extra: extra.slice(0, 60), scris };
  }
  const dupaNume = t => CAT.find(c => c.t === t);
  /* gin tonicul se cumpără ca gin și apă tonică: 50 ml și 150 ml la pahar */
  const desparte = txt => imparte(txt).map(unul).filter(Boolean).flatMap(x => x.t !== 'Gin tonic' ? [x] : [['Gin', 0.05 / 0.7], ['Apă tonică', 0.15]].map(([t, q]) => Object.assign({}, x, { t, c: dupaNume(t), n: x.n * q })));

  const cheie = t => mic(t).replace(/ de casa\b| facut[ae]?.*$/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(w => w.length > 3 ? w.replace(/[aeiu]+$/, '') : w).join(' ');
  /* cheia unui lucru scris de mână, ca să-l pot lega de ce cer oamenii */
  const cheia = t => { const x = desparte(t)[0]; return !x || x.nota ? '' : x.c ? x.t : '?' + cheie(x.t); };
  /* rs = [{ Nume, Nota }]; întoarce lucrurile adunate și ce e doar de ținut minte */
  function aduna(rs, camp) {
    const G = new Map(), note = [], ord = [B, M, A, 'Alte dorințe'];
    for (const r of rs) for (const x of desparte(r[camp || 'Nota'])) {
      if (x.nota) { note.push({ nume: r.Nume, text: x.nota }); continue; }
      const k = x.c ? x.t : '?' + cheie(x.t), g = G.get(k) || { k, t: x.t, s: x.c ? x.c.s : ord[3], c: x.c || null, n: 0, sigur: 0, deSocotit: 0, scris: 0, aprox: false, cine: [], brut: [] };
      g.n += x.n; if (!x.aprox) g.sigur += x.n; if (x.scris) g.brut.push(x.scris); if (x.pret) g.scris += x.pret; else g.deSocotit += x.n; g.aprox = g.aprox || x.aprox;
      const o = g.cine.find(y => y.nume === r.Nume); if (!o) g.cine.push({ nume: r.Nume, extra: x.extra ? [x.extra] : [] }); else if (x.extra && !o.extra.includes(x.extra)) o.extra.push(x.extra); G.set(k, g);
    }
    const poz = g => g.c ? CAT.indexOf(g.c) : 999; return { L: [...G.values()].sort((a, b) => ord.indexOf(a.s) - ord.indexOf(b.s) || poz(a) - poz(b) || a.t.localeCompare(b.t)), note };
  }
  const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
  /* cât scriem în listă: sticlele, dozele și bucățile sunt întregi */
  function cat(g) {
    const intreg = !g.c || (g.c.um !== KG), n = intreg ? Math.max(1, Math.ceil(g.n - 1e-6)) : Math.max(0.5, Math.ceil(g.n * 2 - 1e-6) / 2), um = g.c ? g.c.um : ['buc', 'buc'], z = n % 100;
    return fmt(n) + ' ' + (n === 1 ? um[0] : (n >= 20 && (z === 0 || z > 19) && um !== KG && g.c ? 'de ' : '') + um[1]) + (g.c && g.c.mar ? ' de ' + g.c.mar : '');
  }
  /* ce vine de acasă rămâne cum a scris omul: „5 l”, „o sticlă”; numerele goale se adună */
  const cumAScris = L => { const goale = L.filter(x => num(mic(x)) && /^(?:\d+(?:[.,]\d+)?|[a-z]+)$/.test(mic(x))), rest = L.filter(x => !goale.includes(x)); return [...(goale.length ? [fmt(goale.reduce((a, x) => a + num(mic(x)), 0)) + ' buc'] : []), ...rest].join(' + '); };
  const cine = g => g.cine.map(x => x.nume).join(', ');
  /* felul băuturii („de casă”, „Heineken”) stă la produs, și doar dacă toți cei care l-au scris vor același fel */
  const nume = g => { const f = g.s === B ? g.cine.map(x => x.extra.join(', ')) : []; return g.t + (f.length && f[0] && f.every(x => mic(x) === mic(f[0])) ? ' (' + f[0] + ')' : ''); };

  /* prețul din magazine pentru o cantitate dintr-un produs */
  function pret(Calc, dupa, oferte, s, azi, id, q) {
    const p = dupa[id]; if (!p || q <= 0) return null; if (p.Unitate === 'buc') q = Math.ceil(q - 1e-6);
    const x = Calc.lista([Object.assign({}, p, { CantitateManuala: q, Stare: '', PretPlatit: '', Sters: '', OfertaAleasa: '' })], oferte, s, azi)[0]; return x && x.ales ? { bani: Calc.r2(x.cost + x.sgr), o: x.ales.o } : null;
  }
  function socoteste(Calc, rs, produse, oferte, s, azi, oameni) {
    const dupa = {}; produse.forEach(p => { dupa[p.ID] = p; }); const P = (id, q) => pret(Calc, dupa, oferte, s, azi, id, q), r2 = Calc.r2, { L, note } = aduna(rs), AC = aduna(rs, 'Aduce').L;
    /* ce vine de acasă se scade din ce cumpărăm, dar numai dacă scrie cât; „vin” ține loc și de alb, și de roșu */
    const ram = AC.map(a => ({ a, n: a.sigur })), rude = (x, y) => x !== y && x.startsWith('Vin') && y.startsWith('Vin') && !/fiert/.test(x + y) && (x === 'Vin' || y === 'Vin');
    for (const g of L) { g.rest = Math.max(0, g.n); for (const egal of [true, false]) for (const r of ram) if (r.n > 0 && g.rest > 0 && (egal ? r.a.k === g.k : rude(r.a.k, g.k))) { const m = Math.min(r.n, g.rest); r.n -= m; g.rest -= m; } if (g.rest < 1e-6) g.rest = 0; }
    const acoperit = L.filter(g => !g.rest), acasa = AC.map(a => ({ k: a.k, t: nume(a), cat: cumAScris(a.brut), cine: cine(a) }));
    const unde = o => o ? { m: o.Magazin, link: /^https:/.test(o.Link || '') ? o.Link : '' } : null;
    const R = L.filter(g => g.rest).map(g => {
      let bani = g.scris, ok = !g.deSocotit, o = null;
      if (g.c && g.deSocotit > 0) { const x = g.c.din.map(([id, q]) => P(id, q * Math.min(g.deSocotit, g.rest))); ok = x.every(Boolean); if (ok) { bani += x.reduce((a, y) => a + y.bani, 0); if (x.length === 1) o = x[0].o; else o = { Magazin: [...new Set(x.map(y => y.o.Magazin))].join(', ') }; } }
      return { k: g.k, s: g.s, t: nume(g), cat: (g.aprox ? '≈ ' : '') + cat(Object.assign({}, g, { n: g.rest })), cine: cine(g), unde: unde(o), bani: ok || g.scris ? r2(bani) : null };
    });
    const oam = [...new Set(rs.map(r => r.Nume))]; return { R, acasa, acoperit: acoperit.length, note, tot: r2(R.reduce((a, x) => a + (x.bani || 0), 0)), fara: R.filter(x => x.bani == null).length, scris: oam.length, oameni };
  }
  return { desparte, cheia, aduna, socoteste, cat, cine, nume, mic, CAT };
});
