import type { Preset } from '../lib/types.ts';

export const DEFAULT_PRESETS: Preset[] = [
  { id: 'preset-beer', name: 'Birra Media', volumeML: 400, abv: 5, iconName: 'beer' },
  { id: 'preset-wine', name: 'Calice di Vino', volumeML: 125, abv: 12, iconName: 'wine' },
  { id: 'preset-cocktail', name: 'Cocktail', volumeML: 150, abv: 11, iconName: 'cocktail' },
  { id: 'preset-shot', name: 'Shot', volumeML: 40, abv: 40, iconName: 'shot' },
];
