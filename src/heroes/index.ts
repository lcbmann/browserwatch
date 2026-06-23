import { createBulwark } from './Bulwark';
import { createMedic } from './Medic';
import { createRanger } from './Ranger';
import type { HeroDefinition, HeroType } from '../game/types';

export function createHero(type: HeroType): HeroDefinition {
  if (type === 'bulwark') {
    return createBulwark();
  }

  if (type === 'medic') {
    return createMedic();
  }

  return createRanger();
}
