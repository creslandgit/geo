# GEO Audit Tool — P1VOT by CREME Consultants

An AI-powered GEO (Generative Engine Optimization) audit tool that analyzes any website's readiness for AI search engines like ChatGPT, Claude, Gemini, and Perplexity.

---

## Project Structure

```
geo-audit/
├── index.html                      ← Frontend page
├── netlify.toml                    ← Netlify config
├── netlify/
│   └── functions/
│       └── geo-audit.js            ← Serverless API proxy
└── README.md
```

---

## Deploy to Netlify

### Step 1 — Push to GitHub
1. Create a new GitHub repository
2. Upload all files (maintaining the folder structure above)
3. Commit and push

### Step 2 — Connect to Netlify
1. Go to [netlify.com](https://netlify.com) and log in
2. Click **Add new site → Import an existing project**
3. Connect your GitHub account and select your repository
4. Build settings will auto-detect from `netlify.toml` — leave them as-is
5. Click **Deploy site**

### Step 3 — Add Your Anthropic API Key
1. In Netlify, go to **Site configuration → Environment variables**
2. Click **Add a variable**
3. Set:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** your Anthropic API key (get one at console.anthropic.com)
4. Click **Save**
5. Go to **Deploys → Trigger deploy → Deploy site** to redeploy with the key

### Step 4 — Done!
Your GEO Audit Tool is live at your Netlify URL (e.g. `https://your-site.netlify.app`).

---

## Customization

- **Brand colors** — edit the `:root` CSS variables at the top of `index.html`
- **Logo / name** — update the `<header>` section in `index.html`
- **AI model** — change `claude-sonnet-4-20250514` in `geo-audit.js` if needed
- **Audit depth** — edit the prompt inside `geo-audit.js` to add/remove metrics

---

## How It Works

1. User enters a URL in the frontend (`index.html`)
2. The page calls `/.netlify/functions/geo-audit` (a serverless function)
3. The function securely adds your API key and calls the Anthropic API
4. Claude analyzes the URL and returns a structured JSON audit
5. The frontend renders the scores, recommendations, and visibility guide

The API key is never exposed to the browser — it lives only in Netlify's environment variables.
