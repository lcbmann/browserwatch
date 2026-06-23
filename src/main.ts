import './style.css';
import { Game } from './game/Game';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './game/constants';
import type { HeroType } from './game/types';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app element');
}

const canvas = document.createElement('canvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
app.append(canvas);

let activeGame: Game | null = null;

const heroSelect = document.createElement('div');
heroSelect.className = 'hero-select';
heroSelect.innerHTML = `
  <section class="hero-panel" aria-labelledby="hero-title">
    <h1 id="hero-title">Choose hero</h1>
    <p>Hold the center point, win fights, and reach 100 score before red does.</p>
    <div class="hero-grid">
      <button class="hero-button" data-hero="ranger">
        <strong>Ranger</strong>
        <span>Reliable rifle, delayed grenade, and a short combat roll.</span>
      </button>
      <button class="hero-button" data-hero="bulwark">
        <strong>Bulwark</strong>
        <span>High health, shotgun, projectile shield, and damage reduction.</span>
      </button>
      <button class="hero-button" data-hero="medic">
        <strong>Medic</strong>
        <span>Light weapon, healing pulse, and a quick backward dash.</span>
      </button>
    </div>
  </section>
`;
app.append(heroSelect);

heroSelect.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-hero]');
  if (!button) {
    return;
  }

  const hero = button.dataset.hero as HeroType;
  heroSelect.remove();
  activeGame?.stop();
  activeGame = new Game(canvas, hero);
  activeGame.start();
});
