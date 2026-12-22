/* Meniul pe ore, calendarul și programul magazinelor */
window.PROGRAM = {
  meniu: [
    { k: 'platou', ora: '18:30', t: 'Platou de bun venit', d: 'Salam, șuncă, jumări, cașcaval, telemea, măsline, roșii cherry, ardei, castraveți, pâine și plăcinte calde cu brânză.' },
    { k: 'aperitive', ora: '20:00', t: 'Aperitive reci', d: 'Salată boeuf, salată de vinete, ouă umplute și salată de icre.' },
    { k: 'sarmale', ora: '21:30', t: 'Sarmale cu mămăligă', d: 'Cu smântână, brânză de burduf și ardei iute.' },
    { k: 'principal', ora: '22:15', t: 'Friptură și grătar', d: 'Ceafă, pulpe de pui și mici, cu cartofi la cuptor, murături, muștar și hrean. Ciuperci la grătar pentru vegetarieni.' },
    { k: 'desert', ora: '23:15', t: 'Desert', d: 'Cozonac, tort, fursecuri, praline și fructe.' },
    { k: 'miez', ora: '00:00', t: 'La mulți ani, 2027', d: 'Spumant, 12 boabe de strugure, artificii și confetti.' },
    { k: 'noapte', ora: '02:00', t: 'Gustarea de noapte', d: 'Cârnați calzi, chipsuri, alune, popcorn și covrigei.' },
    { k: 'ianuarie', ora: '1 ian., 12:00', t: 'Masa de după', d: 'Ciorbă de pui cu borș și smântână, ouă, ce a rămas din platouri, cafea și ceai.' },
    { k: 'bauturi', ora: 'Toată seara', t: 'Bar', d: 'Bere, vin, whisky, vodkă, gin tonic, sucuri, apă și gheață.' },
    { k: 'masa', ora: 'Toată seara', t: 'Masa și curățenia', d: 'Farfurii, pahare, tacâmuri, șervețele, saci.' }
  ],
  zile: [
    { z: 26, pana: 28, t: 'Până luni, 28 decembrie', s: 'Tot ce nu se strică', tasks: [['b1', 'Băuturi, băcănie, gustări, consumabile și decorațiuni: vezi lista de mai jos'], ['b2', 'Medicamentele de la farmacie'], ['b3', 'Verificați ce aveți deja: tirbușon, prelungitor, boxă, tăvi mari, oale pentru sarmale și ciorbă'], ['b4', 'Stabiliți cine ce aduce și cine conduce'], ['b5', 'Faceți loc în frigider. Pentru băuturi merge și o ladă frigorifică']] },
    { z: 29, pana: 29, t: 'Marți, 29 decembrie', s: 'Ziua cumpărăturilor mari', tasks: [['c1', 'Carne, mezeluri, lactate, ouă, cartofi, fructe tari'], ['c2', 'La întoarcere: carnea și lactatele direct în frigider, sub 4 °C'], ['c3', 'Desărați frunzele de varză murată în apă rece, peste noapte']] },
    { z: 30, pana: 30, t: 'Miercuri, 30 decembrie', s: 'Gătit înainte și ultimele proaspete', tasks: [['d1', 'Fierbeți sarmalele, 3-4 ore la foc mic. Răciți-le și apoi la frigider'], ['d2', 'Fierbeți legumele, ouăle și pieptul de pui pentru boeuf. Păstrați-le separat, fără maioneză'], ['d3', 'Marinați ceafa și pulpele de pui, la frigider'], ['d4', 'Faceți salata de vinete']] },
    { z: 31, pana: 31, t: 'Joi, 31 decembrie', s: 'Magazinele mari închid la 18:00', tasks: [['e1', 'Dimineața: pâine și gheață'], ['e2', 'Puneți maioneza în boeuf și țineți salata la frigider până la servire'], ['e3', '14:00: berea, vinul alb și spumantul la rece. Nu lăsați sticle în congelator, crapă'], ['e4', '16:00: decorațiuni, boxă, prelungitor, listă de muzică'], ['e5', '17:00: cartofii tăiați, platourile montate și acoperite'], ['e6', '19:00: cărbunii la grătar, afară. Niciodată în casă sau pe balcon închis'], ['e7', '20:30: sarmalele la încălzit, până sunt fierbinți în mijloc'], ['e8', '23:45: pahare de spumant, struguri și artificii pe masă'], ['e9', 'Mâncarea gătită nu stă mai mult de 2 ore la căldură. Resturile merg la frigider']] },
    { z: 32, pana: 32, t: 'Vineri, 1 ianuarie', s: 'Supermarketurile sunt închise', tasks: [['f1', 'Ciorbă de pui, cafea și multă apă'], ['f2', 'Strângeți ambalajele cu garanție SGR și sticlele'], ['f3', 'Treceți prețurile plătite și încheiați socotelile din Calculator'], ['f4', 'Cine a băut nu conduce. Verificați și dimineața']] }
  ],
  ore: { cap: ['Magazin', '27-30 dec.', '31 dec.', '1 ian.', '2 ian.'], r: [
    ['Carrefour hiper', '07-22', '07-18', 'închis', 'variază'], ['Kaufland', '07-22/23', '07-18', 'închis', '09-18'], ['Lidl', '07-22', '07-18', 'închis', '10-18'], ['Penny', 'obișnuit', '07-18', 'închis', '10-18'], ['Auchan', 'obișnuit', '07-18', 'închis', '10-22'], ['Mega Image', 'obișnuit', 'până la 19', 'închis', '09-19']],
    sursa: 'Orar anunțat de lanțuri și publicat de a1.ro (17 dec.) și national.ro (21 dec. 2026). Unele magazine au program propriu.', link: 'https://a1.ro/news/social/programul-magazinelor-de-craciun-si-revelion-20262027-ce-orar-au-lidl-kaufland-carrefour-auchan-mega-image-si-penny-id1169518.html' }
};
/* ce poate alege lumea: textul, produsul din listă, măsura, cât înseamnă una (0 = e deja socotit la persoană) */
window.DORINTE = {
  bea: [['Bere', 'bere', 'doze', 0.5], ['Bere fără alcool', 'bere-0', 'doze', 0.5], ['Vin alb', 'vin-alb', 'sticle', 0.75], ['Vin roșu', 'vin-rosu', 'sticle', 0.75], ['Prosecco', 'spumant', 'sticle', 0.75], ['Whisky', 'whisky', 'sticle', 0.7], ['Vodcă', 'vodka', 'sticle', 0.7], ['Gin tonic', 'gin', 'pahare', 0.05], ['Suc', 'suc', 'litri', 1], ['Cola', 'cola', 'litri', 1]],
  mananca: [['Grătar', 'ceafa', 'porții', 0.25], ['Mici', 'mici', 'bucăți', 0.06], ['Sarmale', 'tocata', 'porții', 0], ['Salată de boeuf', 'mazare', 'porții', 0], ['Mezeluri și brânzeturi', 'salam', 'porții', 0], ['Fructe', 'mandarine', 'porții', 0], ['Dulciuri', 'tort', 'porții', 0], ['Chipsuri', 'chipsuri', 'pungi', 0.125]]
};
/* lista simplă: un rând pentru mai multe produse */
window.GRUPE = [
  ['Mâncare', 'Carne de grătar', 'ceafa pulpe-pui mici carnati'], ['Mâncare', 'Carne pentru gătit', 'tocata afumatura pui-ciorba piept-pui'], ['Mâncare', 'Mezeluri', 'salam sunca jumari icre'], ['Mâncare', 'Brânzeturi', 'cascaval telemea burduf'], ['Mâncare', 'Ouă, smântână, unt, lapte', 'oua smantana unt lapte'],
  ['Mâncare', 'Legume', 'cartofi morcovi ceapa ceapa-rosie usturoi telina ardei rosii castraveti ciuperci verdeata vinete varza-murata'], ['Mâncare', 'Fructe', 'lamai portocale mandarine struguri banane mere ananas'], ['Mâncare', 'Pâine și plăcinte', 'paine placinta'], ['Mâncare', 'Dulciuri', 'cozonac tort fursecuri praline'], ['Mâncare', 'Gustări', 'chipsuri arahide fistic popcorn covrigei'],
  ['Mâncare', 'Murături și sosuri', 'murati gogosari masline mustar ketchup hrean maioneza'], ['Mâncare', 'De gătit', 'ulei zahar malai orez bulion mazare bors otet'], ['Mâncare', 'Condimente', 'sare piper boia cimbru dafin condiment'],
  ['Băutură', 'Bere', 'bere bere-0'], ['Băutură', 'Vin', 'vin-alb vin-rosu'], ['Băutură', 'Șampanie', 'spumant spumant-0'], ['Băutură', 'Tărie', 'whisky vodka gin lichior'], ['Băutură', 'Sucuri', 'cola suc tonica'], ['Băutură', 'Apă și gheață', 'apa-plata apa-minerala gheata'], ['Băutură', 'Cafea și ceai', 'cafea ceai'],
  ['Altele', 'Farfurii, pahare, tacâmuri', 'farfurii pahare pahare-sampanie furculite cutite linguri servetele'], ['Altele', 'Bucătărie și curățenie', 'role hartie saci folie aluminiu copt tavi caserole detergent bureti scobitori umede'], ['Altele', 'Pentru grătar', 'carbune aprindere bricheta'], ['Altele', 'Decorațiuni și jocuri', 'confetti artificii baloane coifuri lumanari joc'], ['Altele', 'De nu uitat', 'tirbuson desfacator prelungitor baterii'], ['Altele', 'Medicamente', 'paracetamol digestiv antiacid rehidratare plasturi']
].map(([s, t, p]) => ({ s, t, p: p.split(' ') }));
