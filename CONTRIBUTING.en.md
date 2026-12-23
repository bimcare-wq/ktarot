# Contributing (English)

Thanks for your interest in K-TAROT — a tarot service with 22 cards redrawn from Korean stories.
Site: https://ktarot-nine.vercel.app · 한국어: [CONTRIBUTING.md](CONTRIBUTING.md)

## Ways to help
- **Bugs**: [Issues → Bug report](../../issues/new?template=bug.yml). Tell us the device, browser and what you did.
- **Ideas**: [Issues → Idea](../../issues/new?template=idea.yml). "This would be more fun if…" is enough.
- **Docs**: typo fixes in this repository are welcome as PRs.
- **Security issues**: please use a [private advisory](../../security/advisories/new), not a public issue.
- Writing in English is fine. We may reply with the help of translation tools.

## Join as a developer
The front-end code lives in this repository. Anyone can read it and open a PR.
Artwork, video and fonts are removed or replaced with blank images of the same size. Server code and admin screens are not included.

1. For larger work, open an [Idea issue](../../issues/new?template=idea.yml) with **[Dev]** in the title first. Small fixes can go straight to a PR.
2. Fork, work on a branch, and run both checks before opening the PR (the test needs `npm install --no-save playwright`).
   - `python3 tools/check.py`
   - `node tests/smoke.cjs`
3. Once the maintainer approves, we port the change into the live service.
   - Never commit secret keys. Leave the blank images as they are.
   - If AI helped write your code, say so in the PR. All code passes the same automated checks.
   - By opening a PR you agree that K-TAROT may use the contributed code in its service.
4. If your idea is adopted, we agree on scope and compensation together at that point.

## Please
- No personal data (email, phone, birth date) in issues or screenshots.
- Be respectful. Offensive posts may be removed.

## What we don't do
- Card art and characters belong to the artist **TarotJ** and K-TAROT. Please don't reuse them without permission.
- This repository does not solicit investment.
