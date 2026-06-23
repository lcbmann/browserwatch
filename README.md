# Browserwatch MVP

A minimal browser-based 2D top-down hero shooter prototype built with TypeScript, Vite, and HTML Canvas. The MVP focuses on readable arena combat, hero abilities, bots, respawns, and a central control point objective.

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

## Heroes

- Ranger: rifle primary, delayed grenade, short combat roll.
- Bulwark: shotgun primary, temporary projectile shield, brief damage reduction.
- Medic: weak projectile primary, blue-team healing pulse, backward dash.

## Current Features

- Top-down canvas arena with rectangular walls and projectile collision.
- One blue player versus three red bots.
- Red bots move toward the control point and shoot when they have line of sight.
- Health, damage, death, and timed respawn.
- Central circular control point that scores for the sole team inside the zone.
- First team to 100 wins.
- Simple HUD for hero, health, cooldowns, point owner, and score.

## Multiplayer Next Steps

- Move `Game` state updates into an authoritative server tick.
- Replace direct `Input` reads with client input command packets.
- Add snapshot interpolation for actors, projectiles, effects, and objective state.
- Assign stable network IDs to all actors and transient entities.
- Keep rendering client-side only and treat `Renderer` as a pure view of replicated state.
- Add server-side validation for fire rates, ability cooldowns, collision, damage, and scoring.
