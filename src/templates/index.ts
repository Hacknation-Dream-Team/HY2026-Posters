import type { PosterTemplateId, TemplateMetadata } from '../types/poster';
import { ClassicHazardTemplate } from './classicHazard';
import { HighContrastMonoTemplate } from './highContrastMono';
import { CivilDefenseIsoTemplate } from './civilDefenseIso';
import { HousingNoticeTemplate } from './housingNotice';
import { ActionSplitTemplate } from './actionSplit';
import { CompactQrFieldTemplate } from './compactQrField';
import { CustomEditorTemplate } from './customEditor';
import {
  ACTION_SPLIT_META,
  CIVIL_DEFENSE_ISO_META,
  CLASSIC_HAZARD_META,
  COMPACT_QR_FIELD_META,
  HIGH_CONTRAST_MONO_META,
  HOUSING_NOTICE_META,
  TEMPLATE_META_MAP,
} from './metadata';
import type { PosterTemplateDefinition } from './types';

export const BUILTIN_TEMPLATE_DEFINITIONS: PosterTemplateDefinition[] = [
  { meta: CLASSIC_HAZARD_META, Component: ClassicHazardTemplate },
  { meta: HIGH_CONTRAST_MONO_META, Component: HighContrastMonoTemplate },
  { meta: CIVIL_DEFENSE_ISO_META, Component: CivilDefenseIsoTemplate },
  { meta: HOUSING_NOTICE_META, Component: HousingNoticeTemplate },
  { meta: ACTION_SPLIT_META, Component: ActionSplitTemplate },
  { meta: COMPACT_QR_FIELD_META, Component: CompactQrFieldTemplate },
];

export const ALL_TEMPLATE_DEFINITIONS: Record<PosterTemplateId, PosterTemplateDefinition> = {
  'classic-hazard': { meta: CLASSIC_HAZARD_META, Component: ClassicHazardTemplate },
  'high-contrast-mono': { meta: HIGH_CONTRAST_MONO_META, Component: HighContrastMonoTemplate },
  'civil-defense-iso': { meta: CIVIL_DEFENSE_ISO_META, Component: CivilDefenseIsoTemplate },
  'housing-notice': { meta: HOUSING_NOTICE_META, Component: HousingNoticeTemplate },
  'action-split': { meta: ACTION_SPLIT_META, Component: ActionSplitTemplate },
  'compact-qr-field': { meta: COMPACT_QR_FIELD_META, Component: CompactQrFieldTemplate },
  'custom-editor': { meta: TEMPLATE_META_MAP['custom-editor'], Component: CustomEditorTemplate },
};

export const POSTER_TEMPLATES: TemplateMetadata[] = BUILTIN_TEMPLATE_DEFINITIONS.map(
  (def) => def.meta
);

export function getTemplateDefinition(id: PosterTemplateId): PosterTemplateDefinition {
  return ALL_TEMPLATE_DEFINITIONS[id] || ALL_TEMPLATE_DEFINITIONS['classic-hazard'];
}

export function getTemplateMeta(id: PosterTemplateId): TemplateMetadata {
  return TEMPLATE_META_MAP[id] || CLASSIC_HAZARD_META;
}

export type { PosterTemplateDefinition, PosterTemplateProps } from './types';
