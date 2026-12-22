export type Sex = 'M' | 'F';
export type Stomach = 'empty' | 'full';
export type IconName = 'beer' | 'wine' | 'cocktail' | 'shot';

export interface Drink {
  id: string;
  name: string;
  volumeML: number;
  abv: number;
  quantity: number;
}

export interface Preset {
  id: string;
  name: string;
  volumeML: number;
  abv: number;
  iconName: IconName;
}

export interface PastSession {
  id: string;
  date: string;
  drinks: Omit<Drink, 'id'>[];
  peakBac: number;
  riskPeak: number;
}
