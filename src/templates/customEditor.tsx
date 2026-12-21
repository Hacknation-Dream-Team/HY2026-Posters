import React from 'react';
import { CustomTemplateRenderer } from '../components/poster/CustomTemplateRenderer';
import { ClassicHazardTemplate } from './classicHazard';
import type { PosterTemplateProps } from './types';

export const CustomEditorTemplate: React.FC<PosterTemplateProps> = (props) => {
  if (!props.customSchema) {
    return <ClassicHazardTemplate {...props} />;
  }
  return (
    <CustomTemplateRenderer
      schema={props.customSchema}
      config={props.config}
      pushpin={props.pushpin}
      nearestShelters={props.nearestShelters}
      generatedDate={props.generatedDate}
    />
  );
};
