import {
  AlertCategory,
  DisasterCategory,
  EmergencyCategory,
  ShelterFacility,
  SosStatus,
  UserRole,
  VolunteerSkill,
} from '../types';

export const APP_NAME = 'DISCARD';

// Public emergency helpline. Only digits are accepted so tel: links stay valid.
const configuredEmergencyNumber = process.env.EXPO_PUBLIC_EMERGENCY_NUMBER?.trim() || '';
const NATIONAL_EMERGENCY_NUMBER = /^\d{3,6}$/.test(configuredEmergencyNumber)
  ? configuredEmergencyNumber
  : '112';

export const DEFAULT_LOCATION = {
  latitude: 13.0827,
  longitude: 80.2707,
  label: 'Chennai, Tamil Nadu (Demo Default)',
};

export const EMERGENCY_NUMBERS = [
  {
    id: 'national',
    label: 'National Emergency',
    number: NATIONAL_EMERGENCY_NUMBER,
    icon: 'phone-alert',
    color: '#E53935',
  },
  { id: 'ambulance', label: 'Ambulance / Medical', number: '108', icon: 'ambulance', color: '#2EAD65' },
  { id: 'fire', label: 'Fire & Rescue', number: '101', icon: 'fire-truck', color: '#F4511E' },
  { id: 'police', label: 'Police', number: '100', icon: 'shield-account', color: '#1E88E5' },
  { id: 'disaster', label: 'Disaster Helpline', number: '1070', icon: 'lifebuoy', color: '#FF9800' },
];

export const EMERGENCY_CATEGORIES: {
  value: EmergencyCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { value: 'medical', label: 'Medical Emergency', icon: 'hospital-box', color: '#E53935' },
  { value: 'flood_rescue', label: 'Flood Rescue', icon: 'waves', color: '#1E88E5' },
  { value: 'fire', label: 'Fire Emergency', icon: 'fire', color: '#F4511E' },
  { value: 'accident', label: 'Accident', icon: 'car-emergency', color: '#FF9800' },
  { value: 'trapped', label: 'Trapped Person', icon: 'home-alert', color: '#8E24AA' },
  { value: 'missing', label: 'Missing Person', icon: 'account-search', color: '#00897B' },
  { value: 'other', label: 'Other Emergency', icon: 'alert-octagon', color: '#546E7A' },
];

export const DISASTER_CATEGORIES: {
  value: DisasterCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { value: 'flood', label: 'Flood', icon: 'waves', color: '#1E88E5' },
  { value: 'earthquake', label: 'Earthquake', icon: 'waveform', color: '#8D6E63' },
  { value: 'cyclone', label: 'Cyclone', icon: 'weather-hurricane', color: '#5E35B1' },
  { value: 'tsunami', label: 'Tsunami', icon: 'tsunami', color: '#0097A7' },
  { value: 'landslide', label: 'Landslide', icon: 'landslide', color: '#6D4C41' },
  { value: 'fire', label: 'Fire Accident', icon: 'fire', color: '#F4511E' },
  { value: 'industrial', label: 'Industrial Accident', icon: 'factory', color: '#455A64' },
  { value: 'other', label: 'Other', icon: 'alert-circle', color: '#607D8B' },
];

export const ALERT_CATEGORY_META: Record<AlertCategory, { label: string; icon: string; color: string }> = {
  flood_warning: { label: 'Flood Warning', icon: 'waves', color: '#1E88E5' },
  cyclone_warning: { label: 'Cyclone Warning', icon: 'weather-hurricane', color: '#5E35B1' },
  earthquake_alert: { label: 'Earthquake Alert', icon: 'waveform', color: '#8D6E63' },
  tsunami_warning: { label: 'Tsunami Warning', icon: 'tsunami', color: '#0097A7' },
  fire_alert: { label: 'Fire Alert', icon: 'fire', color: '#E53935' },
  heavy_rainfall: { label: 'Heavy Rainfall', icon: 'weather-pouring', color: '#3949AB' },
  landslide_warning: { label: 'Landslide Warning', icon: 'image-filter-hdr', color: '#6D4C41' },
};

export const SOS_STATUS_STEPS: { value: SosStatus; label: string; icon: string }[] = [
  { value: 'submitted', label: 'Request Submitted', icon: 'send-check' },
  { value: 'received', label: 'Request Received', icon: 'inbox-arrow-down' },
  { value: 'team_assigned', label: 'Rescue Team Assigned', icon: 'account-group' },
  { value: 'approaching', label: 'Team Approaching', icon: 'ambulance' },
  { value: 'completed', label: 'Assistance Completed', icon: 'check-decagram' },
];

export const SHELTER_FACILITY_META: Record<ShelterFacility, { label: string; icon: string }> = {
  food: { label: 'Food', icon: 'food' },
  water: { label: 'Drinking Water', icon: 'water' },
  medical: { label: 'Medical Aid', icon: 'medical-bag' },
  electricity: { label: 'Electricity', icon: 'flash' },
  toilets: { label: 'Toilets', icon: 'human-male-female' },
  accessible: { label: 'Accessible', icon: 'wheelchair-accessibility' },
};

export const VOLUNTEER_SKILLS: { value: VolunteerSkill; label: string; icon: string }[] = [
  { value: 'first_aid', label: 'First Aid', icon: 'bandage' },
  { value: 'medical', label: 'Medical Assistance', icon: 'stethoscope' },
  { value: 'food_distribution', label: 'Food Distribution', icon: 'food-variant' },
  { value: 'rescue_assistance', label: 'Rescue Assistance', icon: 'lifebuoy' },
  { value: 'transportation', label: 'Transportation', icon: 'truck-fast' },
  { value: 'communication', label: 'Communication Support', icon: 'radio-tower' },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  citizen: 'Citizen',
  volunteer: 'Volunteer',
  rescue_team: 'Rescue Team',
  admin: 'Administrator',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  citizen: '#1E88E5',
  volunteer: '#2EAD65',
  rescue_team: '#FF9800',
  admin: '#E53935',
};

export const STORAGE_KEYS = {
  ONBOARDED: '@discard/onboarded',
  SESSION_USER: '@discard/session_user',
  THEME_MODE: '@discard/theme_mode',
  LANGUAGE: '@discard/language',
  LARGE_TEXT: '@discard/large_text',
  NOTIF_PREFS: '@discard/notif_prefs',
  CHECKLIST: '@discard/safety_checklist',
  DEMO_DB: '@discard/demo_database_v1',
};
