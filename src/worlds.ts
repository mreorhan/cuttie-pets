import type { ImageSourcePropType } from 'react-native';

export type WorldId = 'meadow' | 'farm' | 'savanna' | 'ocean' | 'forest' | 'polar' | 'bugs' | 'dinos';

/**
 * A themed pack: its own stage backdrop and its own animals (`AnimalDef.world`).
 * Worlds without a painted `background` get a drawn one from `sky`, `ground`
 * and `decor`; drop an image in `assets/worlds/<id>.jpg` and set
 * `background` to replace it.
 */
export type World = {
  id: WorldId;
  name: string;
  icon: string;
  sky: string;
  ground: string;
  /** Ground edge colour, a shade darker than `ground`. */
  horizon: string;
  sun?: string;
  decor: string[];
  background?: ImageSourcePropType;
};

export const worlds: World[] = [
  { id: 'meadow', name: 'Çayır', icon: '🌼', sky: '#CDE8F4', ground: '#A9D38A', horizon: '#8DBD6E', decor: [], background: require('../assets/meadow.jpg') },
  { id: 'farm', name: 'Çiftlik', icon: '🚜', sky: '#CFE9F6', ground: '#BBD98A', horizon: '#9CC06B', sun: '#FFE38A', decor: ['🏡', '🌻', '🌾', '🌻'] },
  { id: 'savanna', name: 'Savana', icon: '🌍', sky: '#FBDDA6', ground: '#E3C27A', horizon: '#CFA85E', sun: '#FFB85C', decor: ['🌳', '🌾', '🪨', '🌳'] },
  { id: 'ocean', name: 'Okyanus', icon: '🌊', sky: '#9ED8EC', ground: '#F3DDAE', horizon: '#5AA8CF', sun: '#FFF1A8', decor: ['🐚', '🪸', '🌴', '🫧'] },
  { id: 'forest', name: 'Orman', icon: '🌲', sky: '#D3EAD3', ground: '#86B77E', horizon: '#6A9D64', decor: ['🌲', '🍄', '🌳', '🌲'] },
  { id: 'polar', name: 'Kutup', icon: '❄️', sky: '#D8ECF7', ground: '#F5FAFD', horizon: '#C9E0EE', sun: '#FFF6D2', decor: ['🏔️', '❄️', '🧊', '❄️'] },
  { id: 'bugs', name: 'Böcekler', icon: '🐞', sky: '#E6F3D6', ground: '#A6D27C', horizon: '#87BB5F', sun: '#FFE38A', decor: ['🌸', '🌼', '🍀', '🌷'] },
  { id: 'dinos', name: 'Dinozorlar', icon: '🦕', sky: '#F4E1C4', ground: '#BFA470', horizon: '#A68A55', sun: '#FFC27A', decor: ['🌋', '🌴', '🥚', '🌴'] },
];

export function world(id: WorldId) {
  return worlds.find((entry) => entry.id === id)!;
}
