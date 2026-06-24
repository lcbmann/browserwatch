import { createBulwark } from './Bulwark';
import { createMedic } from './Medic';
import { createRanger } from './Ranger';
import { createShade } from './Shade';
import { createStriker } from './Striker';
import { createWarden } from './Warden';
import type { HeroDefinition, HeroType } from '../game/types';

export function createHero(type: HeroType): HeroDefinition {
  if (type === 'bulwark') {
    return createBulwark();
  }

  if (type === 'medic') {
    return createMedic();
  }

  if (type === 'striker') {
    return createStriker();
  }

  if (type === 'warden') {
    return createWarden();
  }

  if (type === 'shade') {
    return createShade();
  }

  return createRanger();
}

export const HERO_TYPES: HeroType[] = ['ranger', 'bulwark', 'medic', 'striker', 'warden', 'shade'];

export const HEROES = HERO_TYPES.map((type) => createHero(type));
