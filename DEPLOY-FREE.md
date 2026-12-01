# RookMC Website: Free deploy + live data

The existing React/Vite site has been kept and upgraded. The leaderboard now has ladder selectors for all ten ladders, Elo sorting, a 60-second polling interval, and a visible **DEMO DATA** state until a live API is configured. When the API is configured, the site changes to a **LIVE** state. The server status panel queries mcstatus.io once per minute.

## 1) Free website deploy (Cloudflare Pages)

1. Create a GitHub repository and upload the contents of this project ZIP (the project root should contain `package.json`, `src/`, `vite.config.ts`).
2. In Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Select the repo. Build settings:
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Add these build environment variables (Settings → Environment variables):
   - `VITE_ROOKMC_API_URL`: your Worker API URL (after API deploy)
   - `VITE_SERVER_ADDRESS`: your actual Java address, without port
   - `VITE_BEDROCK_ADDRESS`: actual Bedrock address and port, if applicable
5. Deploy. Cloudflare provides a free `*.pages.dev` address and HTTPS.

If you deploy the website before the API, leave `VITE_ROOKMC_API_URL` blank. It will show sample leaderboard entries with a DEMO label. Do not advertise the demo entries as actual server records.

## 2) Deploy the free stats API

Follow `api/README.md`:
- Create Cloudflare D1 database `rookmc-stats`.
- Update `api/wrangler.toml` with the D1 database ID.
- Apply migration and set a private bearer token secret.
- Deploy Worker.
- Set the website's `VITE_ROOKMC_API_URL` to the Worker URL, then redeploy the Pages site.

## 3) Install the Minecraft bridge

The `bridge/` folder contains a small Paper plugin project. It periodically reads configured Elo placeholders for online players and posts them to the API. It does **not** sync wins/kills/deaths yet; those need their exact ZPP placeholder/API names verified.

Before building/installing, run this in Minecraft for each ladder to confirm the placeholder returns a numeric rating:
`/papi parse me %zpp_elo_ladder_Sword%`

Then build the plugin (`mvn package`), put the jar in `plugins/`, restart, and configure `plugins/RookMCWebBridge/config.yml` with the API URL/token and ladder list. Do not expose the ingest token in your frontend or public repository.

## API ladder keys

Sword=`sword`, Axe=`axe`, Bow=`bow`, Crystal=`crystal`, TNT Cart=`tntcart`, Netpot=`netpot`, Mace=`mace`, Spear+Mace=`spearmace`, Spear+Elytra=`spearelytra`, BuildUHC=`builduhc`.

## Important

This is prepared project code, not yet deployed to your accounts. I cannot create a GitHub repository, Cloudflare account, or set your secrets without your login/authorization. The API and bridge become live after you complete the account-side steps and test the ZPP placeholder outputs.
