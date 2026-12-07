# GitPress Studio — Integrations & API Keys Setup Guide

This guide walks you step-by-step through creating every token/key required to run **GitPress Studio** on your own forked repository with encrypted browser storage and automated GitHub Actions publishing.

---

## Step 0: Fork GitPress Studio Under Your Own Project Name (Apache 2.0)

**GitPress Studio** is licensed under **Apache 2.0** and ships only with starter sample content in `content/` for testing. Keep your personal blog, experiments, and content in a **fork or renamed clone**:

```bash
# Option A: Fork via GitHub UI (rename to e.g. my-engineering-lab) and clone:
git clone https://github.com/<your-username>/<your-content-repo>.git
cd <your-content-repo>

# Option B: Create a standalone repo from GitPress Studio using gh CLI:
gh repo create <your-username>/<your-content-repo> --public --clone
git remote add upstream https://github.com/jonatasemidio/gitpress-studio.git
git fetch upstream
git merge upstream/main --allow-unrelated-histories
```

Then:
1. Edit [`gitpress.config.ts`](../gitpress.config.ts) with your name, bio, GitHub repo (`<your-username>/<your-content-repo>`), thematic publications, and projects.
2. Delete or replace the starter files inside `content/experiments/`, `content/blog/`, `content/linkedin/`, `content/x-twitter/`, and `content/newsletter/`.
3. Start the studio locally:
   ```bash
   npm install
   npm run studio
   ```
4. Open `http://localhost:3000/studio/integrations`.

---

## Step 1: GitHub Repository Connection (Required for Cloud Commits & Secret Sync)

GitPress uses a **Fine-Grained Personal Access Token (PAT)** scoped strictly to **your forked content repository**.

1. Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Click **Generate new token**:
   - **Token name:** `gitpress-studio-<your-repo>`
   - **Expiration:** 90 days (recommended; rotate periodically)
   - **Repository access:** Select **Only select repositories** → pick `<your-username>/<your-content-repo>`
   - **Repository permissions:**
     - **Contents:** `Read and write` *(reads/commits Markdown files in `content/`)*
     - **Secrets:** `Read and write` *(uploads encrypted social tokens to GitHub Actions Secrets)*
     - **Metadata:** `Read-only` *(auto-selected)*
3. Copy the generated `github_pat_...` token.
4. In `/studio/integrations` → **GitHub Repository Connection**:
   - **Repository:** `<your-username>/<your-content-repo>`
   - **Branch:** `main`
   - **Fine-Grained Personal Access Token:** paste your token
   - Click **Test Connection** → verify the badge turns **Connected**.

> **Security note:** Your token is encrypted with Web Crypto **AES-GCM** inside browser `localStorage` and is never written to server disk or committed to Git.

---

## Step 2: AI Account Provider (Optional — for Multi-Format Generation)

Without an AI key, `/studio/generate` still works in **Local Template Mode** so you can test the workflow. To enable live LLM drafting, configure one provider:

### Option A: Google Gemini (Recommended Default)
1. Visit [Google AI Studio](https://aistudio.google.com/apikey) and click **Create API key**.
2. In `/studio/integrations` → **AI Account Provider**:
   - **Provider:** `Google Gemini`
   - **Model:** `gemini-2.5-flash` (or `gemini-2.5-pro`)
   - **API Key:** paste key → click **Test Connection**.

### Option B: OpenAI
1. Visit [OpenAI API Keys](https://platform.openai.com/api-keys) → **Create new secret key**.
2. Select `OpenAI`, model `gpt-4o-mini` (or `gpt-4o`), paste key, and click **Test Connection**.

### Option C: Anthropic Claude
1. Visit [Anthropic Console](https://console.anthropic.com/settings/keys) → **Create Key**.
2. Select `Anthropic Claude`, model `claude-3-5-sonnet-latest`, paste key, and click **Test Connection**.

### Option D: Ollama Local (100% Free & Offline)
1. Install [Ollama](https://ollama.com) and pull a model:
   ```bash
   ollama pull llama3.2
   ollama serve
   ```
2. Select `Ollama Local`, endpoint `http://localhost:11434`, model `llama3.2`, and click **Test Connection**.

---

## Step 3: Social & Distribution Channel Tokens

Configure only the channels you actually plan to auto-publish to. Every non-empty field maps to a GitHub Actions Secret used by [`.github/workflows/auto-publish.yml`](../.github/workflows/auto-publish.yml).

### 3.1 LinkedIn (`LINKEDIN_CLIENT_ID`, `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_AUTHOR_URN`)
1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps) and click **Create app** (associate with a LinkedIn Page).
2. Under the **Products** tab, enable:
   - **Share on LinkedIn** (grants `w_member_social`)
   - **Sign In with LinkedIn using OpenID Connect** (grants `openid`, `profile`)
3. Under **Auth**, copy your **Client ID** and **Client Secret**, and add a redirect URL (e.g. `https://www.linkedin.com/developers/tools/oauth/redirect`).
4. Use LinkedIn's [OAuth 2.0 Token Generator](https://www.linkedin.com/developers/tools/oauth) with scopes `openid profile w_member_social` to generate an **Access Token**.
5. Retrieve your `Author URN` by calling `/v2/userinfo`:
   ```bash
   curl -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" https://api.linkedin.com/v2/userinfo
   ```
   Take the `sub` field from the JSON response and format it as:
   ```text
   urn:li:person:<sub_value>
   ```
6. Paste **Client ID**, **Author URN**, and **Access Token** into `/studio/integrations`.

### 3.2 X / Twitter (`X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET`)
GitPress posts X threads (split on `---` delimiters) using **X API v2** signed with **OAuth 1.0a**.

1. Go to the [X Developer Portal](https://developer.x.com/en/portal/dashboard) and create a Project & App.
2. Open **User authentication settings** → enable **OAuth 1.0a** with **Read and write** permissions (set any callback URL, e.g. `http://localhost:3000`).
3. Go to **Keys and tokens**:
   - Under **Consumer Keys**, generate **API Key** (`X_API_KEY`) and **API Key Secret** (`X_API_SECRET`).
   - Under **Authentication Tokens**, generate **Access Token** (`X_ACCESS_TOKEN`) and **Access Token Secret** (`X_ACCESS_SECRET`) **after** enabling Read and write permissions.
4. Paste all four values into `/studio/integrations`.

### 3.3 Bluesky (`BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD`)
1. Open Bluesky → **Settings → Privacy and Security → App Passwords**.
2. Click **Add App Password**, name it `gitpress-studio`, and copy the generated password.
3. Enter your handle (e.g. `you.bsky.social`) and App Password in `/studio/integrations`.

> Note: When both `BLUESKY_HANDLE` and `BLUESKY_APP_PASSWORD` are synced, `publish-due.mjs` also cross-posts approved `x-twitter` threads to Bluesky automatically.

### 3.4 Mastodon (`MASTODON_INSTANCE_URL`, `MASTODON_ACCESS_TOKEN`)
1. On your Mastodon server, go to **Preferences → Development → New Application**.
2. Grant the `write:statuses` scope and save.
3. Copy **Your access token** and enter your instance URL (e.g. `https://mastodon.social`) + token.

### 3.5 Buttondown Newsletter (`BUTTONDOWN_API_KEY`)
1. Go to [Buttondown Settings → API](https://buttondown.com/settings/api).
2. Copy your **API Key** and paste it into `/studio/integrations`.

---

## Step 4: Save Vault & One-Click Sync to GitHub Actions Secrets

1. In `/studio/integrations`, click **Save Encrypted Vault** (encrypts all tokens with AES-GCM in your browser).
2. Click **Sync Tokens to GitHub Secrets**:
   - GitPress fetches your repo's GitHub Actions Public Key (`GET /repos/{owner}/{repo}/actions/secrets/public-key`).
   - Encrypts each social secret using **`libsodium` sealed boxes** (`crypto_box_seal`).
   - Uploads them directly via `PUT /repos/{owner}/{repo}/actions/secrets/{secret_name}`.
3. Verify on GitHub: **Your Fork → Settings → Secrets and variables → Actions** — you should see every synced secret listed.

### Secret Name Reference Table

| GitHub Actions Secret | Channel | Used By |
| :--- | :--- | :--- |
| `LINKEDIN_CLIENT_ID` | LinkedIn | Reference / OAuth |
| `LINKEDIN_ACCESS_TOKEN` | LinkedIn | `scripts/publishers/linkedin.mjs` |
| `LINKEDIN_AUTHOR_URN` | LinkedIn | `scripts/publishers/linkedin.mjs` |
| `X_API_KEY` | X (Twitter) | `scripts/publishers/twitter.mjs` |
| `X_API_SECRET` | X (Twitter) | `scripts/publishers/twitter.mjs` |
| `X_ACCESS_TOKEN` | X (Twitter) | `scripts/publishers/twitter.mjs` |
| `X_ACCESS_SECRET` | X (Twitter) | `scripts/publishers/twitter.mjs` |
| `BLUESKY_HANDLE` | Bluesky | `scripts/publishers/bluesky.mjs` |
| `BLUESKY_APP_PASSWORD` | Bluesky | `scripts/publishers/bluesky.mjs` |
| `MASTODON_INSTANCE_URL` | Mastodon | Mastodon channel |
| `MASTODON_ACCESS_TOKEN` | Mastodon | Mastodon channel |
| `BUTTONDOWN_API_KEY` | Buttondown | `scripts/publishers/buttondown.mjs` |

---

## Step 5: Protect `/studio` in Production (Optional)

If you deploy your fork publicly (for example on Vercel) and want `/studio` protected behind a login screen:
1. Set the environment variable `GITPRESS_STUDIO_PASSPHRASE` to a strong secret in your hosting provider (or `.env.local`).
2. Leave `GITPRESS_STUDIO_PASSPHRASE` empty locally when running `npm run studio` for frictionless local editing.

---

## Step 6: Test the Automated GitHub Actions Publisher (Dry Run)

1. In your forked repository on GitHub, open the **Actions** tab and enable workflows if prompted.
2. Select **GitPress Auto-Publish** → click **Run workflow**.
3. Choose **`dry_run: true`** and run it.
4. Check the job logs to confirm `scripts/publishers/publish-due.mjs` scans your `content/` folders cleanly before switching to scheduled live runs (`0 * * * *`).
