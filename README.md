# PortfolioGenie

PortfolioGenie helps developers turn project information into a polished portfolio through a guided workflow. Developers choose which projects to feature, review and edit portfolio text, customize the design, preview the result, and publish a portfolio page.

## What you can do

- Create an account or sign in through the configured authentication API.
- Enter a GitHub username and review the available portfolio data. When GitHub synchronization is unavailable, the app uses its bundled sample profile and repositories.
- Select the projects to feature and review their descriptions.
- Choose a tone for the About section, use a suggestion, edit it manually, or request a fresh AI suggestion.
- Generate a short portfolio description with the AI service or write one yourself.
- Choose from six themes, three accent colours, grid or list project layouts, and optional portfolio sections.
- Preview the full portfolio and individual project pages before sharing them.
- Edit profile details and contact information in Settings. Draft state is saved in browser storage.

## How the workflow works

1. **Connect:** Enter a GitHub username to begin. The current offline flow continues with sample portfolio data.
2. **Review:** Choose which repositories should appear in the portfolio.
3. **Polish:** Review About and project-description suggestions. Accept or edit the text you want to use. Continuing from this step saves the About text for the portfolio.
4. **Choose a look:** Set the theme, accent colour, project layout, and visible sections. Open the full-page preview to review your choices.
5. **Publish:** Set the portfolio slug, title, short description, and visibility option. Publishing opens the portfolio at `/p/<slug>` in the running app.

The portfolio page includes a hero section, About, selected projects, optional skills and contact sections, and links to project detail pages.

## Requirements

- Node.js and npm
- A Groq API key for live AI generation
- Access to the authentication API configured in `vite.config.js` for account registration and login

The GitHub synchronization service is not currently connected. The app can still be explored with the sample profile and project data.

## Install and run

1. Open a terminal in the project folder.
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root and add your server-side Groq key:

   ```env
   GROQ_API_KEY=your_groq_api_key
   ```

   Keep `.env` private. It is excluded from Git by `.gitignore`.

4. Start the development app and its local AI server:

   ```bash
   npm run dev
   ```

5. Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

The AI server listens on `http://localhost:3005`. The development server proxies AI requests to it and authentication requests to the backend target configured in `vite.config.js`. If the authentication API or AI service is unavailable, those connected features cannot complete requests; the local portfolio workflow and sample data remain available.

### Other commands

| Command | Purpose |
| --- | --- |
| `npm run server` | Start only the local AI server on port 3005. |
| `npm run build` | Create a production frontend build in `dist/`. |
| `npm run preview` | Preview the production build locally after running `npm run build`. |

Do not start a second AI server on port 3005 while `npm run dev` is already running.

## Try the app without external services

1. Open the Connect page and enter a username.
2. Select or clear repositories on the Review page.
3. On the Polish page, use the displayed About suggestion or edit the text manually. The default suggestions and project descriptions can be reviewed without making an AI request.
4. Choose a theme and customize the accent, layout, and visible sections.
5. Open the full-page preview, continue to Publish, and publish the portfolio route.
6. Refresh the page to check that the saved browser session restores the portfolio state.

## Manual smoke-test checklist

| Area | Check | Expected result | External service |
| --- | --- | --- | --- |
| Connect | Submit an empty username, then enter one | Empty input cannot continue; a valid non-empty value opens Review | No |
| Review | Select and clear repositories | The selected count changes and at least one project is required to continue | No |
| About | Use a suggestion, edit it, and continue | The chosen About text appears in the preview and on the portfolio page | No for the default suggestion; yes for regeneration |
| Theme | Change theme, accent, layout, and section toggles | Preview reflects each selected option | No |
| Publish | Try a short or reserved slug, then a valid slug | Invalid values block publishing; a valid slug opens `/p/<slug>` | No |
| Persistence | Refresh while signed in, then sign out | Saved session restores after refresh; sign out clears the current session | No |
| AI generation | Regenerate About and generate a short description | A non-empty suggestion is shown and can be saved | Local AI server, Groq key, network |
| Authentication | Register and log in with valid and invalid credentials | The API response is handled and useful feedback is shown | Configured authentication API |

There is no automated test command configured in `package.json`; use the manual checklist for a smoke test.

## Project structure

```text
src/
  components/       Shared UI components
  context/          Portfolio state, persistence, and AI request helpers
  data/             Sample profile, project, theme, and suggestion data
  pages/             Landing, account, workflow, settings, and portfolio pages
  styles/            Application styles
server.js            Local Express AI endpoints
ai.js                Groq request and prompt functions
dev.js               Starts Vite and the local AI server together
vite.config.js        Vite setup and API proxies
```

## AI endpoints

The local Express server exposes:

- `POST /api/generate-about` — generate an About suggestion from profile and project details.
- `POST /api/generate-description` — generate a short portfolio description.
- `POST /api/polish` — rewrite a project description.

These endpoints use the server-side `GROQ_API_KEY`; do not place the key in frontend code or commit it to the repository.
