export type EnergyType = 'solar' | 'wind' | 'hydro' | 'thermal' | 'nuclear';
export type ProjectStatus = 'operational' | 'under_construction';
export type Language = 'en' | 'ar';
export type Page = 'map' | 'dashboard' | 'simulator';

export interface Project {
  id: number;
  name: { en: string; ar: string };
  type: EnergyType;
  capacity: number;
  status: ProjectStatus;
  developer: string;
  region: { en: string; ar: string };
  coords: { lat: number; lng: number };
  image: string;
}

export type TranslationFunction = (key: string) => string;

export interface SimulatorResult {
    expectedAnnualProductionMWh: number;
    co2EmissionsAvoidedTons: number;
    homesPowered: number;
    analysisText: {
        en: string;
        ar: string;
    };
}