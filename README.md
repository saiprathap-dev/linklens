# 🔍 LinkLens — Free Link Safety Checker

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Offline](https://img.shields.io/badge/works-offline-brightgreen.svg)](#-use-it)
[![No signup](https://img.shields.io/badge/signup-none-blue.svg)](#-use-it)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](CONTRIBUTING.md)

**Paste any link or message. Instantly see scam risk signals — with clear reasons,
in English and Tamil.** Free, open source, works offline in your browser, no signup,
nothing is uploaded.

> Built by [Sai Prathap](https://github.com/saiprathap-dev), a Class 12
> student from Chennai 🇮🇳, because family members keep receiving fake bank/KYC links.
> If LinkLens protects someone you know, a ⭐ helps it reach more people.

---

## 🚀 Use it

- **Live demo:** https://saiprathap-dev.github.io/linklens/
- **Offline:** download this repo and open `index.html` — one single file,
  no install, no server. Save it on your phone and use it anywhere.

Paste a link **or the whole suspicious message** (WhatsApp/SMS) and tap **Check link**.

## ✨ What it checks

| Signal | Example |
|---|---|
| 🏦 Brand impersonation | `paytm-kyc.xyz` is not `paytm.com` (48 brands incl. SBI, HDFC, Kotak, Canara, IRCTC, UIDAI, DigiLocker, Amazon, WhatsApp…) |
| 👀 Look-alike domains | `amaz0n`, `g00gle`, one-letter misspellings |
| 🎭 `@` trick | `google.com@evil.top` really goes to `evil.top` |
| 🔢 IP-address links | `http://192.168.1.5/bank` |
| 🌐 Punycode | `xn--…` domains hiding foreign look-alike letters |
| 🔗 URL shorteners | bit.ly, tinyurl, rb.gy… real destination hidden |
| 🏠 Free hosting | 000webhost, netlify.app, github.io… anyone can create in minutes |
| ⚠️ Risky TLDs | `.xyz`, `.top`, `.click`, `.loan`… |
| 🧩 Structure tricks | excess subdomains, many hyphens, digit-letter mix, odd ports, encoded paths, no HTTPS |
| 💬 Message pressure | urgency ("account blocked, verify now"), OTP/password requests (English + Tanglish) |
| 📱 Remote-access / APK scams | "install AnyDesk / this APK, share your screen" |
| 💸 Advance-fee scams | registration/processing fee first for a prize, job, loan or refund |
| 🚨 Digital-arrest / fake courier scams | "CBI/customs seized your parcel", "pay clearance fee", TRAI SIM-block threats |
| 📲 UPI collect-request scams | "scan QR / enter UPI PIN to receive refund" — PIN is only for sending money |

You get a **risk score (0–100)**, a clear verdict, every reason in plain
**English or Tamil (தமிழ்)**, and the safest next step.

## 🛡️ Honest limits

LinkLens reads **visible signals only** — it does not visit the website.
**"Low risk" never means 100% safe**, and a clever scam can score low.
When in doubt: don't tap the link; open the official app or type the official
website yourself. Never share OTP, PIN or password with anyone.

## 🛠️ For developers

```bash
git clone https://github.com/saiprathap-dev/linklens.git
cd linklens
node tests/checker.test.js   # tests, zero dependencies
# open index.html in a browser
```

Use the checker in your own project:

```js
const { checkUrl, checkText } = require('./checker.js');
checkUrl('https://amaz0n-verify.xyz/login');
// { score: 70, level: 'high', signals: [ {code:'brand-impersonation', en:'…', ta:'…'}, … ] }
checkText('URGENT verify KYC https://sbi-kyc.xyz share OTP'); // checks links + message
```

- `checker.js` — the engine (browser + Node, no dependencies)
- `index.html` — single-file app with the engine embedded

## 🗺️ Roadmap

- [ ] More brands & regional banks; Hindi / Telugu / Malayalam UI 🌐
- [ ] QR-code link scanning with phone camera
- [ ] Browser extension (right-click → check link)
- [ ] WhatsApp-share button + installable PWA
- [ ] Community scam-domain blocklist

Ideas and PRs welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
Beginner-friendly tasks are labeled
[`good first issue`](https://github.com/saiprathap-dev/linklens/labels/good%20first%20issue).

## ❤️ Support

LinkLens is free forever. You can help by:

- ⭐ **Starring this repo** and sharing it with family groups
- 🐛 Reporting a scam link it missed (open an issue — it makes everyone safer)
- 💻 Hiring me: I build websites/apps for businesses — reach me on GitHub

## 📄 License

[MIT](LICENSE). Not affiliated with WhatsApp, Meta, or any brand listed.
