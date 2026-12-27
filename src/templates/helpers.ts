import type { PosterConfig, PushpinState, TemplateMetadata } from '../types/poster';

export const EVACUATION_STEPS = [
  'Zamknij okna i drzwi wejściowe.',
  'Odetnij gaz, wyłącz prąd i zakręć zawór wody.',
  'Zabierz dokumenty, leki, wodę (min. 2L) i latarkę.',
  'Nie korzystaj z windy — udaj się pieszo do schronu.',
];

export function resolvePosterTitles(config: PosterConfig, meta: TemplateMetadata) {
  return {
    title: config.title.trim() || meta.defaultTitle,
    subtitle: config.subtitle.trim() || meta.defaultSubtitle,
  };
}

export function getPinAddressLabel(pushpin: PushpinState | null): string {
  if (!pushpin) return 'Kliknij na mapie, aby postawić pinezkę';
  if (pushpin.isResolvingAddress) return 'Sprawdzanie adresu...';
  return pushpin.address;
}
