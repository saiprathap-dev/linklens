/* LinkLens — offline link safety checker. Browser + Node, zero dependencies.
   It never claims a link is "100% safe": it only reports visible risk signals. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LinkLens = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SHORTENERS = ['bit.ly','tinyurl.com','t.co','goo.gl','rb.gy','cutt.ly','shorturl.at','is.gd','v.gd','ow.ly','buff.ly','rebrand.ly','tiny.cc','s.id','lnkd.in','qr.ae','adf.ly','shorte.st','bc.vc'];
  var FREE_HOSTING = ['000webhostapp.com','weebly.com','wixsite.com','blogspot.com','wordpress.com','github.io','netlify.app','vercel.app','firebaseapp.com','web.app','glitch.me','repl.co','surge.sh','pages.dev','workers.dev','trycloudflare.com','ngrok.io','ngrok-free.app'];
  var RISKY_TLD = ['zip','mov','xyz','top','click','loan','win','bid','gq','tk','ml','cf','ga','work','party','review','science','trade','date','faith','accountant','cricket','download','racing','online','site','fun','icu','buzz','monster','quest','best','live','shop','store','vip','pro','info','biz','cc','su','pw','rest','cam','sbs','cfd'];
  var BRANDS = {
    google:['google.com','google.co.in','youtube.com','gmail.com'], amazon:['amazon.com','amazon.in'],
    flipkart:['flipkart.com'], paytm:['paytm.com'], phonepe:['phonepe.com'], gpay:['pay.google.com'],
    whatsapp:['whatsapp.com','wa.me'], instagram:['instagram.com'], facebook:['facebook.com','fb.com'],
    sbi:['sbi.co.in','onlinesbi.sbi'], hdfc:['hdfcbank.com'], icici:['icicibank.com'], axis:['axisbank.com'],
    irctc:['irctc.co.in'], uidai:['uidai.gov.in'], incometax:['incometax.gov.in'],
    microsoft:['microsoft.com','live.com','outlook.com'], apple:['apple.com','icloud.com'],
    netflix:['netflix.com'], paypal:['paypal.com'], telegram:['telegram.org','t.me'],
    meesho:['meesho.com'], swiggy:['swiggy.com'], zomato:['zomato.com'], jio:['jio.com'],
    airtel:['airtel.in'], postoffice:['indiapost.gov.in'], fedex:['fedex.com'], dhl:['dhl.com'],
    kotak:['kotak.com'], pnb:['pnbindia.in'], canarabank:['canarabank.com'],
    bankofbaroda:['bankofbaroda.in'], indianbank:['indianbank.in'],
    unionbank:['unionbankofindia.co.in'], idfcfirst:['idfcfirstbank.com'],
    yesbank:['yesbank.in'], indusind:['indusind.com'], cred:['cred.club'],
    groww:['groww.in'], zerodha:['zerodha.com'], upstox:['upstox.com'],
    digilocker:['digilocker.gov.in'], epfo:['epfindia.gov.in'], pmkisan:['pmkisan.gov.in'],
    parivahan:['parivahan.gov.in'], bluedart:['bluedart.com'], delhivery:['delhivery.com'],
    dream11:['dream11.com']
  };
  var URGENCY = /\b(urgent|immediately|expire[sd]?|last chance|act now|within \d+ (hours?|minutes?)|account (will be )?(blocked|suspended|closed)|verify now|kyc (update|expire)|click now|free (gift|prize|money)|you (have )?won|lottery|reward points? expire)\b/i;
  var SECRET_ASK = /\b(otp|one[- ]time password|cvv|pin number|password|bank (details|account number)|share (the|your) code)\b/i;
  var REMOTE_ACCESS = /\b(anydesk|teamviewer|quicksupport|screen ?share|remote access|download (the|this|our) app|install (the|this) apk)\b|\.apk\b/i;
  var ADVANCE_FEE = /\b(registration fee|processing fee|advance (payment|fee)|refundable (deposit|fee)|pay (rs\.?|\u20b9|inr) ?\d+[^.]{0,40}\b(refund|prize|job|loan|delivery|kyc))\b/i;
  var UPI_RECEIVE = /\bcollect request\b|upi:\/\/pay\?/i;
  var UPI_PIN_QR = /\b(enter|type|put)\b[^.]{0,30}\b(upi )?pin\b|\b(scan|scanning)\b[^.]{0,30}\bqr\b/i;
  var RECEIVE_MONEY = /\b(receive|refund|cashback|prize|money back|get your money)\b/i;
  var AUTHORITY_SCAM = /\bdigital arrest\b|\b(cbi|enforcement directorate|customs|narcotics|cyber ?cell|police)\b[^.]{0,60}\b(seized|illegal|arrest|warrant|money laundering|stay on (the )?(call|video)|do not (tell|inform) anyone)\b|\btrai\b[^.]{0,60}\bsim\b/i;
  var COURIER_FEE = /\b(parcel|courier|package|shipment)\b[^.]{0,60}\b(held|seized|customs|clearance fee|release fee)\b|\b(customs|clearance|release) fee\b/i;
  var TAMIL_ASK = /(otp|password|pin).{0,20}(sollu|anuppu|share|kodunga|solunga)|(kyc|account).{0,20}(block|close|mudiyum|expire)/i;

  function editDistance(a, b) {
    var m = a.length, n = b.length, dp = [];
    for (var i = 0; i <= m; i++) dp.push([i]);
    for (var j = 1; j <= n; j++) dp[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1] + (a[i-1]===b[j-1]?0:1));
    return dp[m][n];
  }
  function registrable(host) {
    var p = host.split('.');
    var twoLevel = ['co.in','gov.in','ac.in','co.uk','com.au','co.jp','com.br'];
    if (p.length >= 3 && twoLevel.indexOf(p.slice(-2).join('.')) !== -1) return p.slice(-3).join('.');
    return p.slice(-2).join('.');
  }
  function extractUrls(text) {
    var found = String(text || '').match(/\b(?:https?:\/\/|www\.)[^\s<>"')\]]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>"')\]]*)?/gi) || [];
    return found.map(function (u) { return u.replace(/[.,;:!?]+$/, ''); })
      .filter(function (u, i, a) { return a.indexOf(u) === i && /\.[a-z]{2,}/i.test(u); });
  }

  function checkUrl(raw) {
    var signals = [];
    function add(code, points, en, ta) { signals.push({ code: code, points: points, en: en, ta: ta }); }
    var input = String(raw || '').trim();
    if (/^(javascript|data|vbscript):/i.test(input))
      add('dangerous-scheme', 60, 'This is not a normal web link — it can run code.', 'இது சாதாரண லிங்க் இல்ல — கோட் ஓட வைக்கும்.');
    var withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : 'https://' + input;
    var url;
    try { url = new URL(withScheme); } catch (e) {
      return { url: input, score: 50, level: 'medium', signals: [{ code:'invalid', points:50,
        en:'This link is malformed and cannot be verified.', ta:'இந்த லிங்க் சரியான வடிவில் இல்ல, சரிபார்க்க முடியாது.' }] };
    }
    var host = url.hostname.toLowerCase(), reg = registrable(host), labels = host.split('.');
    var tld = labels[labels.length - 1], sld = reg.split('.')[0];
    if (url.protocol === 'http:') add('no-https', 15, 'No HTTPS — connection is not encrypted.', 'HTTPS இல்ல — இணைப்பு பாதுகாப்பானது இல்ல.');
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.indexOf(':') !== -1)
      add('ip-host', 35, 'Link uses a raw IP address instead of a website name.', 'வெப்சைட் பேருக்கு பதிலா IP எண் இருக்கு.');
    if (input.indexOf('@') !== -1 && input.indexOf('@') < input.indexOf(host) + host.length)
      add('at-trick', 40, '"@" trick: the real website is the part AFTER @, not before.', '"@" தந்திரம்: @ க்கு பின்னாடி இருக்கிறது தான் உண்மையான வெப்சைட்.');
    if (host.indexOf('xn--') !== -1) add('punycode', 35, 'Punycode domain — can hide look-alike foreign letters.', 'Punycode டொமைன் — போலி எழுத்துகளை மறைக்கலாம்.');
    if (SHORTENERS.indexOf(reg) !== -1) add('shortener', 25, 'Shortened link — the real destination is hidden.', 'சுருக்கப்பட்ட லிங்க் — உண்மையான இடம் மறைஞ்சிருக்கு.');
    if (FREE_HOSTING.some(function (d) { return host === d || host.endsWith('.' + d); }))
      add('free-hosting', 20, 'Hosted on a free website service — anyone can create this in minutes.', 'இலவச வெப்சைட் சேவையில் இருக்கு — யாரும் நிமிஷத்தில் உருவாக்கலாம்.');
    if (RISKY_TLD.indexOf(tld) !== -1) add('risky-tld', 15, 'Domain ending ".' + tld + '" is commonly abused by scam sites.', '".' + tld + '" முடிவு ஸ்கேம் சைட்களில் அதிகம் பயன்படுது.');
    if (labels.length >= 4) add('many-subdomains', 15, 'Many subdomains — often used to fake a trusted name.', 'நிறைய subdomain — நம்பிக்கையான பேரை போலியா காட்ட பயன்படும்.');
    if ((sld.match(/-/g) || []).length >= 2) add('many-hyphens', 10, 'Many hyphens in the domain name.', 'டொமைன் பேரில் நிறைய hyphen இருக்கு.');
    if (/\d/.test(sld) && /[a-z]/.test(sld)) add('digit-letter-mix', 10, 'Letters mixed with digits (like "amaz0n") — a look-alike trick.', 'எழுத்தும் எண்ணும் கலந்திருக்கு ("amaz0n" மாதிரி) — போலி தந்திரம்.');
    if (url.port) add('odd-port', 15, 'Unusual port number in the link.', 'லிங்கில் வழக்கமில்லாத port எண் இருக்கு.');
    if (input.length > 120) add('very-long', 8, 'Very long link — real destination is hard to see.', 'ரொம்ப நீளமான லிங்க் — உண்மையான இடம் தெரியல.');
    if (/%[0-9a-f]{2}/i.test(url.pathname) && (url.pathname.match(/%[0-9a-f]{2}/gi) || []).length >= 4)
      add('encoded-path', 10, 'Heavily encoded link path hides where it goes.', 'Encoded பாதை எங்க போகுதுன்னு மறைக்குது.');

    if (/\.apk($|\?)/i.test(url.pathname + url.search))
      add('apk-download', 30, 'Direct APK download — installing apps from links is a common phone-takeover scam.', 'APK நேரடி டவுன்லோட் — லிங்கில் இருந்து ஆப் நிறுவுவது போன் கைப்பற்றும் ஸ்கேம்.');

    Object.keys(BRANDS).forEach(function (brand) {
      var official = BRANDS[brand].some(function (d) { return reg === d || host.endsWith('.' + d); });
      if (official) return;
      var normalized = host.replace(/0/g,'o').replace(/1/g,'l').replace(/3/g,'e').replace(/5/g,'s').replace(/[^a-z]/g, '');
      var inHost = normalized.indexOf(brand) !== -1;
      var inPath = (url.pathname + url.search).toLowerCase().indexOf(brand) !== -1;
      var lookalike = sld.length >= 4 && editDistance(sld.replace(/-/g,''), brand) <= 1 && sld.replace(/-/g,'') !== brand;
      if (inHost) add('brand-impersonation', 45, 'Uses the name "' + brand + '" but this is NOT the official ' + brand + ' website (' + BRANDS[brand][0] + ').',
        '"' + brand + '" பேரை பயன்படுத்துது, ஆனா இது அதிகாரப்பூர்வ ' + brand + ' வெப்சைட் இல்ல (' + BRANDS[brand][0] + ').');
      else if (lookalike) add('lookalike', 40, 'Domain looks like a misspelling of "' + brand + '" — a classic fake-site trick.',
        'டொமைன் "' + brand + '" மாதிரியே தப்பா எழுதியிருக்கு — போலி சைட் தந்திரம்.');
      else if (inPath) add('brand-in-path', 20, 'Mentions "' + brand + '" in the link path, but the website itself is not ' + brand + '.',
        'லிங்கில் "' + brand + '" பேர் இருக்கு, ஆனா வெப்சைட் ' + brand + ' இல்ல.');
    });

    var score = Math.min(100, signals.reduce(function (s, x) { return s + x.points; }, 0));
    return { url: input, host: host, domain: reg, score: score,
      level: score >= 45 ? 'high' : score >= 18 ? 'medium' : 'low', signals: signals };
  }

  function checkText(text) {
    var urls = extractUrls(text).map(checkUrl);
    var messageSignals = [];
    if (URGENCY.test(text)) messageSignals.push({ code:'urgency', points:15,
      en:'Message creates urgency/fear (expire, blocked, act now) — a pressure tactic.',
      ta:'மெசேஜ் அவசரம்/பயம் உருவாக்குது — அழுத்தம் கொடுக்கும் தந்திரம்.' });
    if (SECRET_ASK.test(text) || TAMIL_ASK.test(text)) messageSignals.push({ code:'secret-ask', points:30,
      en:'Message mentions OTP/password/PIN. Never share these with anyone.',
      ta:'OTP/password/PIN பத்தி கேக்குது. இதை யாருக்கும் சொல்லாதீங்க.' });
    if (REMOTE_ACCESS.test(text)) messageSignals.push({ code:'remote-access', points:30,
      en:'Asks you to install an app / share your screen (AnyDesk-type). Banks never do this — it gives them control of your phone.',
      ta:'ஆப் நிறுவ / screen share சொல்லுது (AnyDesk மாதிரி). வங்கி இதை செய்யாது — உங்க போன் அவங்க கட்டுப்பாட்டில் போகும்.' });
    if (UPI_RECEIVE.test(text) || (UPI_PIN_QR.test(text) && RECEIVE_MONEY.test(text))) messageSignals.push({ code:'upi-receive-scam', points:35,
      en:'UPI PIN / QR scan is only for SENDING money — never needed to receive a refund, cashback or prize. This is a collect-request scam.',
      ta:'UPI PIN / QR scan பணம் அனுப்ப மட்டும் தான் — refund/cashback/prize வாங்க தேவையில்ல. இது collect-request ஸ்கேம்.' });
    if (ADVANCE_FEE.test(text)) messageSignals.push({ code:'advance-fee', points:25,
      en:'Asks for an advance/processing/registration fee first — classic advance-fee scam pattern.',
      ta:'முதலில் advance/processing/registration fee கேக்குது — advance-fee ஸ்கேம் முறை.' });
    if (AUTHORITY_SCAM.test(text)) messageSignals.push({ code:'authority-impersonation', points:35,
      en:'Fake police/CBI/customs/TRAI threat ("digital arrest", parcel seized, SIM block). Real officers never arrest or take money over a call — hang up and call 1930.',
      ta:'போலி police/CBI/customs/TRAI மிரட்டல் ("digital arrest", parcel பிடிச்சாங்க, SIM block). உண்மையான அதிகாரி call-ல கைது/பணம் கேட்க மாட்டார் — cut பண்ணி 1930-க்கு call பண்ணுங்க.' });
    if (COURIER_FEE.test(text)) messageSignals.push({ code:'courier-customs-fee', points:25,
      en:'Parcel held / customs clearance fee demand — a common courier scam. Check only on the courier company official app/website, never pay via a link.',
      ta:'Parcel held / customs fee கேக்குது — courier ஸ்கேம் முறை. Courier company official app/website-ல மட்டும் check பண்ணுங்க, link வழியா pay பண்ணாதீங்க.' });
    var worst = urls.reduce(function (m, u) { return Math.max(m, u.score); }, 0);
    var score = Math.min(100, worst + messageSignals.reduce(function (s, x) { return s + x.points; }, 0));
    if (!urls.length && !messageSignals.length) score = 0;
    return { urls: urls, messageSignals: messageSignals, score: score,
      level: !urls.length && !messageSignals.length ? 'none' : score >= 45 ? 'high' : score >= 18 ? 'medium' : 'low' };
  }
  return { checkUrl: checkUrl, checkText: checkText, extractUrls: extractUrls };
});
