# CouncilExec — Proof-of-Work Static Site

Ready-to-deploy static Proof-of-Work website for **CouncilExec** (`https://councilexec.vercel.app`) by Aftab Memon.

## Included Files
- `index.html`, `styles.css`, `app.js` — Interactive Bento Proof-of-Work site (v1 Live HLD Graph, 6 Production Concept Labs, 10 ADRs & Trade-offs, and v2 Adversarial Claim Court Coming Soon)
- `CouncilExec_Launch_Demo.mp4` — Actual 91.3s launch demo recording (auto-loaded by `index.html`)
- `demo-poster.jpg` — Video poster frame extracted from the demo
- `CouncilExec_v2_HLD_LLD_Architecture.pdf` — Complete 13-page technical architecture reference (linked directly for download)
- `vercel.json` — Clean static headers & caching config

## Deploy in 30 Seconds

### Option A: Vercel CLI (Recommended)
```bash
cd councilexec-pow-site
npx vercel --prod
```

### Option B: Netlify Drop
Drag and drop the entire `councilexec-pow-site/` folder into [app.netlify.com/drop](https://app.netlify.com/drop).

### Option C: Local Preview
```bash
cd councilexec-pow-site
python3 -m http.server 8080
# Open http://localhost:8080
```
