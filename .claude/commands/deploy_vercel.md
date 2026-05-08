Deploy this project to Vercel and return the live URL. Follow these steps in order:

## 1. Check Vercel CLI

Run `vercel --version` to check if the Vercel CLI is installed.
- If not found, install it: `npm install -g vercel`

## 2. Check authentication

Run `vercel whoami` to check login status.
- If not authenticated, tell the user to run `! vercel login` in the prompt (this opens an interactive browser login), then wait for them to confirm before continuing.

## 3. Ensure vercel.json is configured

Check if `vercel.json` exists in the project root. If it does NOT exist, create it with:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "framework": "vite"
}
```

This tells Vercel to use the `build/` output directory (Vite is configured with `outDir: 'build'` in vite.config.ts).

## 4. Deploy to production

Run: `vercel --prod --yes`

- `--prod` deploys to the production URL (not a preview URL)
- `--yes` accepts all project configuration prompts automatically

## 5. Report the result

Parse the command output to find the production URL (it looks like `https://<project-name>.vercel.app`).
Display the URL clearly so the user can open it in a browser.

If any step fails, diagnose the error and suggest a fix before stopping.
