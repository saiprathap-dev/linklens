# Contributing to LinkLens

Thanks for helping make the internet safer! 🙏

## Easy ways to contribute (no coding needed)

1. **Report a missed scam link** — open an issue with the link (remove personal
   info like your phone number/OTP first!). These reports directly improve detection.
2. **Add a brand** — tell us a bank/company whose fake sites you see, with its
   official domain.
3. **Translate** — Hindi, Telugu, Malayalam, Kannada, Bengali UI/reasons.
4. **Share** LinkLens with family groups — most victims are non-technical users.

## Code contributions

```bash
git clone https://github.com/ganambalganambal011-debug/linklens.git
cd linklens
node tests/checker.test.js   # must pass before and after your change
```

- Keep it **zero-dependency** and working offline in one HTML file.
- New signal? Add it in `checker.js` with `en` + `ta` reason text, a sensible
  score, and a test in `tests/checker.test.js`.
- After changing `checker.js`, keep the embedded copy in `index.html` in sync
  (paste the file content into the first `<script>` block).
- Never make the tool claim a link is "100% safe".
- Small, focused PRs merge fastest. Check `good first issue` labels to start.

## Code of conduct

Be kind. This project protects ordinary people from scams — keep discussions
helpful and spam-free.
