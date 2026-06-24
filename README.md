# Browserwatch MVP

A browser-based 2D top-down hero shooter prototype built with TypeScript, Vite, and HTML Canvas. The current version focuses on readable `.io` arena combat, role-distinct heroes, local bots, multiple maps, respawns, ability effects, and a central control point objective.

## Run

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

For a production build:

```bash
npm run build
```

## GitHub Pages

This project is configured for GitHub project pages at:

```text
https://<your-github-username>.github.io/browserwatch/
```

Deployment is handled by `.github/workflows/deploy-pages.yml`. Push to `main`, then in GitHub go to `Settings -> Pages` and set the source to `GitHub Actions` if it is not already selected.

If you rename the repository or use a custom domain, update `base` in `vite.config.ts`.

## Controls

- `WASD`: move
- Mouse: aim
- Left click: primary fire
- Right click or `E`: hero ability
- `Shift`: mobility or defensive ability
- `R`: reload
- `Q`: ultimate ability

## Heroes

- Ranger: rifle primary, delayed grenade, short combat roll.
- Bulwark: shotgun primary, temporary projectile shield, brief damage reduction.
- Medic: weak projectile primary, blue-team healing pulse, backward dash.
- Striker: fast burst SMG, micro rocket fan, blink dash.
- Warden: heavy pulse orb, slowing gravity well, defensive anchor.
- Shade: precision shard, rail shot with burn, evasive phase step.

## Maps

- Crossfire Depot: balanced center fight with side cover and firing lanes.
- Freight Yard: crate clusters and short-range brawl angles.
- Neon Gardens: open center with diagonal shots and symmetric pockets.

## Current Features

- Top-down canvas arena with rectangular walls and projectile collision.
- Improved main menu with hero and map selection.
- One blue player with four blue ally bots versus five red bots.
- Bots move toward the control point, pick enemy targets, shoot when they have line of sight, reload, use abilities, and spend ultimates.
- Role-readable hero silhouettes, colors, health bars, shields, beams, fields, explosions, burn, and slow indicators.
- Ammo, reload timing, ultimate charge, kill feed, K/D, damage, healing, alive team counts, and objective time tracking.
- Health, damage, death, and timed respawn.
- Central circular control point that scores for the sole team inside the zone, with overtime if the point is contested at 100.
- First team to 100 wins.
- Simple HUD for hero, health, cooldowns, point owner, and score.

## Multiplayer Next Steps

- Move `Game` state updates into an authoritative server tick.
- Replace direct `Input` reads with client input command packets.
- Add snapshot interpolation for actors, projectiles, effects, and objective state.
- Assign stable network IDs to all actors and transient entities.
- Keep rendering client-side only and treat `Renderer` as a pure view of replicated state.
- Add server-side validation for fire rates, ability cooldowns, collision, damage, and scoring.
