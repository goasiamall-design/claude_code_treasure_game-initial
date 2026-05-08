Deploy this Vite project to GitHub Pages and return the live URL. Follow these steps in order:

## 1. Check required tools

Run these checks in parallel:
- `git --version` — must be installed
- `gh --version` — GitHub CLI must be installed (install from https://cli.github.com if missing)
- `gh auth status` — must be authenticated (tell user to run `! gh auth login` if not)

Stop and report if any tool is missing or not authenticated.

## 2. Check git repository status

Run `git status` to check if the project is a git repo.

If NOT a git repo:
- Run `git init`
- Run `git add .`
- Run `git commit -m "Initial commit"`

If it IS a git repo, check for uncommitted changes with `git status --short`. If there are any, stage and commit them:
- `git add .`
- `git commit -m "Update before GitHub Pages deploy"`

## 3. Check for GitHub remote

Run `git remote -v` to see if a remote named `origin` exists.

**If no remote exists** — create a new GitHub repo:
1. Get the current folder name with PowerShell: `Split-Path -Leaf (Get-Location)`
2. Run: `gh repo create <folder-name> --public --source=. --remote=origin --push`
   - This creates the repo, links it as `origin`, and pushes the current branch.

**If remote already exists** — push any new commits:
- `git push origin HEAD`

## 4. Get repo info

Run `gh repo view --json name,owner` to get the repo name and owner username.
Parse the output to extract:
- `REPO_NAME` — the repository name
- `GITHUB_USER` — the owner login

## 5. Set Vite base path for GitHub Pages

GitHub Pages serves the site at `https://<user>.github.io/<repo>/`, so Vite must know the sub-path.

Read `vite.config.ts`. Check if a `base` field already exists in `defineConfig({...})`.

- If `base` is missing or set to `'/'`, update it to `'/<REPO_NAME>/'`
- Use the Edit tool to insert `base: '/<REPO_NAME>/',` right after the opening `defineConfig({` line (before `plugins:`).

After editing, commit the change:
- `git add vite.config.ts`
- `git commit -m "Set Vite base path for GitHub Pages"`
- `git push origin HEAD`

## 6. Install gh-pages package (if needed)

Check `package.json` for `gh-pages` in dependencies or devDependencies.

If not present, run: `npm install --save-dev gh-pages`

## 7. Build the project

Run: `npm run build`

If the build fails, show the error and stop.

## 8. Deploy to gh-pages branch

Run: `npx gh-pages -d build`

This pushes the contents of the `build/` directory to the `gh-pages` branch on GitHub.

## 9. Enable GitHub Pages (if not already enabled)

Run: `gh api repos/<GITHUB_USER>/<REPO_NAME>/pages --method POST -f source[branch]=gh-pages -f source[path]=/ 2>&1`

If the response says Pages is already enabled (HTTP 409), that is fine — continue.

## 10. Wait briefly and get the Pages URL

GitHub Pages can take 30–60 seconds to become live. Run:
`gh api repos/<GITHUB_USER>/<REPO_NAME>/pages --jq '.html_url'`

The URL will be in the form: `https://<GITHUB_USER>.github.io/<REPO_NAME>/`

## 11. Report the result

Display the live URL clearly so the user can open it. Note that GitHub Pages may take up to 60 seconds to publish — if the page shows a 404 initially, wait a moment and refresh.

If any step fails, diagnose the error and suggest a fix before stopping.
