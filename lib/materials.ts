// Only these sample selections can populate a public quote link.
export type MaterialChoice = { material: string; finish: string };
export const materialChoices = new Map<string, MaterialChoice>([
  ['pla-silk', { material: 'PLA', finish: 'Silk' }],
  ['pla-matte', { material: 'PLA', finish: 'Matte' }],
  ['pla-marble', { material: 'PLA', finish: 'Marble' }],
  ['pla-glow', { material: 'PLA', finish: 'Glow in the dark' }],
  ['petg', { material: 'PETG', finish: '' }],
  ['asa', { material: 'ASA', finish: '' }],
]);
