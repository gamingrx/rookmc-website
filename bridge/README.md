# RookMC Web Bridge (Elo sync)

Small Paper plugin that reads each configured player's current ladder rating through PlaceholderAPI and pushes it to the RookMC Worker API. It only synchronizes players who are online; ratings already in D1 stay stored when they log out.

## Important placeholder check
Before installing, test each placeholder in-game with PlaceholderAPI, e.g.:
`/papi parse me %zpp_elo_ladder_Sword%`
The configured placeholder format is based on the Elo placeholder previously used on RookMC. If your ZPP version returns a different placeholder or the placeholder name is case-sensitive, edit `elo-placeholder` and/or ladder names in `config.yml`.

## Build
Requires JDK 21 and Maven:
`mvn package`
The jar is `target/rookmc-web-bridge-1.0.0.jar`.

## Install
1. Install PlaceholderAPI and make sure the ZPP expansion is loaded.
2. Put the bridge jar in `plugins/` and restart.
3. Edit `plugins/RookMCWebBridge/config.yml`: API URL, token, placeholder, ladders.
4. Restart or reload the plugin (prefer a full restart).
5. Check console for sync messages; enable `debug: true` temporarily if needed.

This first bridge sends Elo only. Wins, kills, deaths and match history need exact ZPP data/API fields and can be added after the rating feed is verified.
