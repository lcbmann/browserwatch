import './style.css';
import { Game } from './game/Game';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './game/constants';
import { ARENA_MAPS } from './game/maps';
import { HEROES } from './heroes';
import type { HeroType, MapId } from './game/types';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app element');
}

const canvas = document.createElement('canvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
app.append(canvas);

let activeGame: Game | null = null;
let selectedHero: HeroType = 'ranger';
let selectedMap: MapId = 'crossfire';

const heroSelect = document.createElement('div');
heroSelect.className = 'hero-select';
heroSelect.innerHTML = `
  <section class="hero-panel" aria-labelledby="hero-title">
    <div class="menu-header">
      <div>
        <p class="eyebrow">Browserwatch Arena</p>
        <h1 id="hero-title">Hero Control</h1>
      </div>
      <button class="start-button" data-start>Start Match</button>
    </div>
    <p class="menu-copy">Pick a role, choose a map, hold the control point, and win the team fight to 100 score.</p>
    <h2>Heroes</h2>
    <div class="hero-grid">
      ${HEROES.map(
        (hero) => `
          <button class="hero-button ${hero.type === selectedHero ? 'is-selected' : ''}" data-hero="${hero.type}">
            <span class="hero-token" style="--hero-color: ${hero.color}; --hero-accent: ${hero.accent}">${hero.name[0]}</span>
            <strong>${hero.name}</strong>
            <small>${hero.role} · ${hero.primaryLabel} · ${hero.abilityLabel}</small>
            <span>${hero.tagline}</span>
          </button>
        `,
      ).join('')}
    </div>
    <h2>Maps</h2>
    <div class="map-grid">
      ${ARENA_MAPS.map(
        (map) => `
          <button class="map-button ${map.id === selectedMap ? 'is-selected' : ''}" data-map="${map.id}">
            <span class="map-swatch" style="--map-floor: ${map.floor}; --map-accent: ${map.accent};"></span>
            <strong>${map.name}</strong>
            <span>${map.description}</span>
          </button>
        `,
      ).join('')}
    </div>
    <p class="controls-line">WASD move · Mouse aim · Left click fire · E/right click ability · Shift mobility</p>
  </section>
`;
app.append(heroSelect);

heroSelect.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const heroButton = target.closest<HTMLButtonElement>('[data-hero]');
  const mapButton = target.closest<HTMLButtonElement>('[data-map]');
  const startButton = target.closest<HTMLButtonElement>('[data-start]');

  if (heroButton) {
    selectedHero = heroButton.dataset.hero as HeroType;
    updateSelection('[data-hero]', selectedHero);
  }

  if (mapButton) {
    selectedMap = mapButton.dataset.map as MapId;
    updateSelection('[data-map]', selectedMap);
  }

  if (!startButton) {
    return;
  }

  heroSelect.remove();
  activeGame?.stop();
  activeGame = new Game(canvas, selectedHero, selectedMap);
  activeGame.start();
});

function updateSelection(selector: string, selected: string): void {
  document.querySelectorAll<HTMLButtonElement>(selector).forEach((button) => {
    const value = button.dataset.hero ?? button.dataset.map;
    button.classList.toggle('is-selected', value === selected);
  });
}
