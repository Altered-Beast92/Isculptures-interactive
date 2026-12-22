// Registry mapping guide slug -> TSX body component.
// To add a body: create <slug>.tsx in this folder, import it here, add it to the map, and give
// the guide an entry in content/guides.ts (without `sections`). scripts/check-guides.mjs
// fails the build if the two drift apart.

import type { ComponentType } from 'react';
import PersonalisedBabyShowerKeepsakes from './personalised-baby-shower-keepsakes';
import PersonalisedChristmasPlaceSettings from './personalised-christmas-place-settings';
import CorporateChristmasGifts from './corporate-christmas-gifts-3d-printed';
import WholesaleSaintStatuesIcons from './wholesale-saint-statues-icons-church-shops';
import CustomTrophiesCorporateAwards from './custom-trophies-corporate-awards';
import PersonalisedWeddingBonbonniere from './personalised-wedding-bonbonniere';
import BulkQuoteChecklist from './bulk-3d-printing-quote-checklist';

export const guideBodies: Record<string, ComponentType> = {
  'personalised-baby-shower-keepsakes': PersonalisedBabyShowerKeepsakes,
  'personalised-christmas-place-settings': PersonalisedChristmasPlaceSettings,
  'corporate-christmas-gifts-3d-printed': CorporateChristmasGifts,
  'wholesale-saint-statues-icons-church-shops': WholesaleSaintStatuesIcons,
  'custom-trophies-corporate-awards': CustomTrophiesCorporateAwards,
  'personalised-wedding-bonbonniere': PersonalisedWeddingBonbonniere,
  'bulk-3d-printing-quote-checklist': BulkQuoteChecklist,
};
