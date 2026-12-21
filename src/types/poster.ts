export interface ShelterFeatureProperties {
  id: string;
  nazwa: string;
  rodzaj: string;
  adres: string;
  gmina: string;
  powiat: string;
  wojewodztwo: string;
  dostepnosc: string;
}

export interface ShelterPoint extends ShelterFeatureProperties {
  lng: number;
  lat: number;
}

export interface NearestShelter {
  index: number;
  shelter: ShelterPoint;
  distanceMeters: number;
  walkMinutes: number;
}

export interface PushpinState {
  lat: number;
  lng: number;
  address: string;
  isResolvingAddress?: boolean;
}

export type PosterTemplateId =
  | 'classic-hazard'
  | 'high-contrast-mono'
  | 'civil-defense-iso'
  | 'housing-notice'
  | 'action-split'
  | 'compact-qr-field'
  | 'custom-editor';

export type CustomTemplateSectionKey =
  | 'pin-address'
  | 'shelters'
  | 'evacuation-steps'
  | 'siren-guide'
  | 'notes-footer';

export type StripeVariant = 'red-white' | 'amber-black' | 'mono' | 'none';

export interface CustomTemplateSchema {
  id: string;
  name: string;
  version: 1;
  theme: {
    stripeVariant: StripeVariant;
    headerBg: string;
    headerText: string;
    accentColor: string;
    surfaceBg: string;
    borderColor: string;
    mapGrayscale: boolean;
  };
  layout: {
    bodyMode: 'map-full' | 'split-left-map' | 'split-right-map';
    sheltersStyle: 'cards-3' | 'rows-3';
    qrPlacement: 'header' | 'footer' | 'hidden';
  };
  sectionsOrder: CustomTemplateSectionKey[];
  hiddenSections: CustomTemplateSectionKey[];
  defaults: {
    title: string;
    subtitle: string;
  };
}

export interface EmergencyContact {
  label: string;
  number: string;
}

export interface PosterConfig {
  templateId: PosterTemplateId;
  title: string;
  subtitle: string;
  buildingLabel: string;
  localNote: string;
  assemblyPoint: string;
  showQrCode: boolean;
  showAvailability: boolean;
  showWalkTime: boolean;
  showSirenGuide: boolean;
  showInstructions: boolean;
  emergencyContacts: EmergencyContact[];
}

export interface TemplateMetadata {
  id: PosterTemplateId;
  name: string;
  badge: string;
  shortDesc: string;
  printPrinciple: string;
  accentHex: string;
  defaultTitle: string;
  defaultSubtitle: string;
}

export interface ShelterGeoJsonPointGeometry {
  type: 'Point';
  coordinates: [number, number];
}

export interface ShelterGeoJsonFeature<P = ShelterFeatureProperties> {
  type: 'Feature';
  geometry: ShelterGeoJsonPointGeometry;
  properties: P;
}

export interface ShelterGeoJsonCollection<P = ShelterFeatureProperties> {
  type: 'FeatureCollection';
  features: ShelterGeoJsonFeature<P>[];
}

export interface MapViewState {
  center: [number, number];
  zoom: number;
}
