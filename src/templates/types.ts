import type React from 'react';
import type {
  CustomTemplateSchema,
  NearestShelter,
  PosterConfig,
  PushpinState,
  TemplateMetadata,
} from '../types/poster';

export interface PosterTemplateProps {
  config: PosterConfig;
  customSchema?: CustomTemplateSchema;
  pushpin: PushpinState | null;
  nearestShelters: NearestShelter[];
  generatedDate: string;
}

export interface PosterTemplateDefinition {
  meta: TemplateMetadata;
  Component: React.FC<PosterTemplateProps>;
}
