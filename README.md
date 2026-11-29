# CareerGap AI

Skill-gap analyzer. HTML + CSS + JS frontend, Netlify Function backend, xAI Grok API.

## Deploy (GitHub + Netlify)

1. Push this folder to a new GitHub repo.
2. In Netlify: Add new project > Import an existing project > GitHub > pick the repo.
3. Build settings (also set in netlify.toml):
   - Build command: (empty)
   - Publish directory: public
   - Functions directory: netlify/functions
4. Site configuration > Environment variables, add:
   - XAI_API_KEY = your key from console.x.ai
   - XAI_MODEL   = a model ID available on your account (e.g. grok-latest)
5. Deploys > Trigger deploy (needed after adding variables).

## Run locally

    cp .env.example .env     # then edit .env with your real key
    npm run dev              # opens http://localhost:8888

Never commit .env or put the API key in frontend code.
