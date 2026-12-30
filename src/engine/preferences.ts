import type { HeroSave } from '../types/arcana';

export const accents = {
  'Arcane Lavender':'#aa90cb', Moonstone:'#82b4ed', 'Forest Sage':'#94c4a0',
  Amber:'#f3aa63', Crimson:'#ef7985', 'Royal Gold':'#e9c16b', Rosewood:'#df94b6'
};

export function validAccent(value:unknown):value is keyof typeof accents {
  return typeof value==='string' && Object.hasOwn(accents,value);
}

export function activeNotes(notes:HeroSave['boardNotes'], now=Date.now()){
  if(!Array.isArray(notes))return [];
  return notes.filter(n=>n && typeof n.text==='string' && n.text.trim() && n.text.length<=180 &&
    [n.paper,n.pin,n.seal].every(Number.isInteger) &&
    n.paper>=0 && n.paper<4 && n.pin>=0 && n.pin<4 && n.seal>=0 && n.seal<5 &&
    [0,1,3,7,30].includes(n.days) && Number.isFinite(n.expires) && (n.expires===0 || n.expires>now)
  ).slice(0,3);
}
