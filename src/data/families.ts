import type { Kind } from './places.ts';
// The six families and two spare ones. Names, trades, wants and signs are drafts (docs/GDD.md).
export const WANTS = ['kin', 'quiet', 'address', 'sea', 'work', 'busy'] as const;
export type Want = (typeof WANTS)[number];
export type FamilyId = 'rosa' | 'bellini' | 'conti' | 'marino' | 'ferro' | 'vitale' | 'galli' | 'serra';
export const FAMILIES: Record<FamilyId, { name: string; trade: Kind[] | 'fish'; want: Want; sign: string; colour: string; white?: boolean }> = {
  rosa: { name: 'Rosa', trade: ['farm', 'bakery'], want: 'kin', sign: 'wheat', colour: '#c2283c' },
  bellini: { name: 'Bellini', trade: ['lumber', 'carpenter'], want: 'quiet', sign: 'pine', colour: '#23723a' },
  conti: { name: 'Conti', trade: ['quarry'], want: 'address', sign: 'tower', colour: '#74409c' },
  marino: { name: 'Marino', trade: 'fish', want: 'sea', sign: 'fish', colour: '#1e5fbf' },
  ferro: { name: 'Ferro', trade: ['mine', 'smithy'], want: 'work', sign: 'hammer', colour: '#2e2f38' },
  vitale: { name: 'Vitale', trade: ['store', 'tavern'], want: 'busy', sign: 'jug', colour: '#de9a0b' },
  galli: { name: 'Galli', trade: ['farm', 'tavern'], want: 'busy', sign: 'rooster', colour: '#c2283c', white: true },
  serra: { name: 'Serra', trade: ['quarry', 'lumber'], want: 'quiet', sign: 'key', colour: '#1e5fbf', white: true },
};
export const FIRST_NAMES = 'Ada Aldo Alba Amedeo Anita Bice Bruno Carla Celso Cira Corrado Dalia Dante Delia Dino Edda Elio Elsa Emma Enzo Ercole Ettore Fausto Flora Fulvio Gaia Gemma Gino Greta Guido Ida Ilario Ines Italo Lea Lelio Lia Lidia Livio Lucio Luisa Marta Mauro Mina Mirella Nando Nella Nerina Nico Olga Orso Otto Pia Piero Rina Rocco Romeo Sara Silvio Stella Tea Teo Tina Tullio Ugo Vera Vito Wanda Zita Zeno'.split(' ');
