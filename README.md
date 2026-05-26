# Product Design Team — Collaboration Guide

Welcome to the **Product Design** repo. This is our shared workspace for prototypes, components, and assets. We use **Claude Cowork** as our AI collaborator, and **GitHub** to keep everyone in sync.

No terminal knowledge required — Claude handles all git operations for you.

---

## Team Members

| Name | GitHub | Folder |
|------|--------|--------|
| Jonathan | @jonathanbleier | `/designers/jonathan` |
| Designer 2 | — | `/designers/designer-2` |
| Designer 3 | — | `/designers/designer-3` |
| Designer 4 | — | `/designers/designer-4` |

> Update this table with your GitHub usernames once everyone has signed up.

---

## Folder Structure

```
/Product-Design
  /designers
    /jonathan          ← your personal workspace
    /designer-2
    /designer-3
    /designer-4
  /shared
    /components        ← shared UI components & design tokens
    /prototypes        ← shared prototypes ready for review
    /assets            ← shared images, icons, exports
  README.md
```

**Rule of thumb:** Work freely in your own `/designers/[name]` folder. When something is ready to share with the team, move or copy it into `/shared`.

---

## One-Time Setup (do this once per person)

### 1. Create a GitHub account
Go to [github.com](https://github.com) and sign up with your work email.

### 2. Accept the repo invite
Jonathan will send you a collaborator invite to your email. Accept it to get read/write access.

### 3. Generate a Personal Access Token (PAT)
This is your password for GitHub — you only create it once.

1. GitHub → Profile photo → **Settings**
2. Left sidebar → **Developer settings** (very bottom)
3. **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**
4. Name it `Claude Cowork`, set expiration to 90 days (or No expiration)
5. Check the **`repo`** scope only
6. Click **Generate token** → copy it immediately and save it somewhere safe (e.g. Apple Notes)

### 4. Set up Claude Cowork
1. Open the **Claude** desktop app → Cowork mode
2. Click the folder icon → select (or create) a local folder, e.g. `~/Documents/Product-Design`
3. Tell Claude:
   > *"Clone this repo into my folder: `https://github.com/jonathanbleier/Product-Design.git` — my token is `ghp_...`"*
4. Claude clones the repo and you're ready to go.

---

## Daily Workflow

### ① Start of every session — Pull first
Always sync before you start working:
> *"Pull the latest from GitHub"*

Claude runs `git pull` and you get everyone's latest changes.

### ② Do your work
Create files, edit prototypes, build components — Claude can help you every step of the way. Work in your `/designers/[name]` folder or in `/shared` for team-facing work.

### ③ End of session — Push your work
> *"Commit and push my changes — [brief description of what you did]"*

Claude stages all your changes, commits with your message, and pushes to GitHub. Done.

---

## Claude Commands Cheat Sheet

| What you want to do | What to say to Claude |
|---|---|
| Get the latest team work | *"Pull from GitHub"* |
| Save & share your work | *"Commit and push — [what you did]"* |
| See recent changes | *"Show me the git history"* |
| See what you changed | *"What files have I modified?"* |
| Undo your last push | *"Revert my last commit"* |
| See who changed a file | *"Who last edited [filename]?"* |
| Resolve a conflict | *"There's a merge conflict, help me sort it out"* |

---

## Team Rules

1. **Pull before you push** — always start a session with a pull to avoid conflicts.
2. **Write clear commit messages** — describe what you did, not just "changes".
   - ✅ `Add onboarding flow prototype v2`
   - ✅ `Update button component hover states`
   - ❌ `stuff` / `update` / `asdf`
3. **Own your folder** — work freely in `/designers/[your-name]`, ask the team before editing someone else's files.
4. **Shared folder = reviewed work** — only move things to `/shared` when they're ready for team use.
5. **Conflicts happen** — don't panic. Just tell Claude and it will walk you through fixing it.

---

## Getting Help

- **GitHub issues?** Ask Jonathan or tell Claude what's wrong — it can diagnose and fix most git problems.
- **Token expired?** Generate a new PAT (same steps as above) and tell Claude: *"Update my GitHub token to `ghp_...`"*
- **Not sure what's in the repo?** Ask Claude: *"What files are in the repo and what does each one do?"*

---

*Last updated: May 2026 — maintained by the Product Design team*
