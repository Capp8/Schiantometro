import { Beer, GlassWater, Martini, Wine, type LucideProps } from 'lucide-react';
import type { IconName } from '../lib/types.ts';

const ICONS = { beer: Beer, wine: Wine, cocktail: Martini, shot: GlassWater };
export const ICON_LABELS: Record<IconName, string> = {
  beer: 'Birra',
  wine: 'Vino',
  cocktail: 'Cocktail',
  shot: 'Shot',
};

export function DrinkIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon aria-hidden {...props} />;
}
