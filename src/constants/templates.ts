import type { PosterConfig } from '../types/poster';

export { POSTER_TEMPLATES, getTemplateMeta } from '../templates';

export const DEFAULT_POSTER_CONFIG: PosterConfig = {
  templateId: 'classic-hazard',
  title: '',
  subtitle: '',
  buildingLabel: '',
  localNote: '',
  assemblyPoint: '',
  showQrCode: true,
  showAvailability: true,
  showWalkTime: true,
  showSirenGuide: true,
  showInstructions: true,
  emergencyContacts: [
    { label: 'Alarmowy', number: '112' },
    { label: 'Straż Pożarna', number: '998' },
    { label: 'Pogotowie', number: '999' },
  ],
};
