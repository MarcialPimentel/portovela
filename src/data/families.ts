import type { Kind } from './places.ts';
// The major families: four in the village, two spare ones, and two that only older towns have until later districts. Names, trades, wants and signs are drafts (docs/GDD.md).
/** What a family wants is also what it leads: the wants, strengths and favours all hang on this one word */
export const WANTS = ['fields', 'sea', 'forge', 'quiet', 'busy'] as const;
export type Want = (typeof WANTS)[number];
export type FamilyId = 'rosa' | 'bellini' | 'conti' | 'marino' | 'ferro' | 'vitale' | 'galli' | 'serra';
/** A spare family has no trade or want of its own: it takes up those of the family that left */
export const FAMILIES: Record<FamilyId, { name: string; trade?: Kind[]; want?: Want; sign: string; colour: string; white?: boolean }> = {
  rosa: { name: 'Rosa', trade: ['farm', 'bakery'], want: 'fields', sign: 'wheat', colour: '#c2283c' },
  bellini: { name: 'Bellini', trade: ['lumber', 'carpenter'], want: 'busy', sign: 'pine', colour: '#23723a' },
  conti: { name: 'Conti', trade: ['quarry'], want: 'quiet', sign: 'tower', colour: '#74409c' },
  marino: { name: 'Marino', trade: ['jetty'], want: 'sea', sign: 'fish', colour: '#1e5fbf' },
  ferro: { name: 'Ferro', trade: ['mine', 'smithy'], want: 'forge', sign: 'hammer', colour: '#2e2f38' },
  vitale: { name: 'Vitale', trade: ['store', 'tavern'], want: 'busy', sign: 'jug', colour: '#de9a0b' },
  galli: { name: 'Galli', sign: 'sun', colour: '#c2283c', white: true },
  serra: { name: 'Serra', sign: 'key', colour: '#1e5fbf', white: true },
};
/** The four that lead something in the village */
export const LEADS = { fields: 'rosa', sea: 'marino', forge: 'ferro', quiet: 'conti' } as const;
export type Lead = keyof typeof LEADS;
export const leads = (want: Want): want is Lead => want in LEADS;
/** They clash by design: what one asks for, its rival pays for */
export const RIVAL: Record<Lead, Lead> = { fields: 'sea', sea: 'fields', forge: 'quiet', quiet: 'forge' };
export const FIRST_NAMES = 'Ada Aldo Alba Amedeo Anita Bice Bruno Carla Celso Cira Corrado Dalia Dante Delia Dino Edda Elio Elsa Emma Enzo Ercole Ettore Fausto Flora Fulvio Gaia Gemma Gino Greta Guido Ida Ilario Ines Italo Lea Lelio Lia Lidia Livio Lucio Luisa Marta Mauro Mina Mirella Nando Nella Nerina Nico Olga Orso Otto Pia Piero Rina Rocco Romeo Sara Silvio Stella Tea Teo Tina Tullio Ugo Vera Vito Wanda Zita Zeno'.split(' ');
