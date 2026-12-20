export type UserRole = 'citizen' | 'volunteer' | 'rescue_team' | 'admin';

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type AvailabilityStatus = 'available' | 'busy' | 'offline';

export type LanguageCode = 'en' | 'ta' | 'hi';

export type ThemeMode = 'light' | 'dark' | 'system';

export type EmergencyCategory =
  | 'medical'
  | 'flood_rescue'
  | 'fire'
  | 'accident'
  | 'trapped'
  | 'missing'
  | 'other';

export type SosStatus =
  | 'submitted'
  | 'received'
  | 'team_assigned'
  | 'approaching'
  | 'completed'
  | 'cancelled';

export type DisasterCategory =
  | 'flood'
  | 'earthquake'
  | 'cyclone'
  | 'tsunami'
  | 'landslide'
  | 'fire'
  | 'industrial'
  | 'other';

export type AlertCategory =
  | 'flood_warning'
  | 'cyclone_warning'
  | 'earthquake_alert'
  | 'tsunami_warning'
  | 'fire_alert'
  | 'heavy_rainfall'
  | 'landslide_warning';

export type ShelterFacility =
  | 'food'
  | 'water'
  | 'medical'
  | 'electricity'
  | 'toilets'
  | 'accessible';

export type VolunteerSkill =
  | 'first_aid'
  | 'medical'
  | 'food_distribution'
  | 'rescue_assistance'
  | 'transportation'
  | 'communication';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export interface UserProfile {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  profile_image?: string;
  emergency_contacts: EmergencyContact[];
  preferred_language: LanguageCode;
  created_at: string;
}

export interface EmergencyRequest {
  request_id: string;
  user_id: string;
  requester_name: string;
  requester_phone: string;
  emergency_type: EmergencyCategory;
  latitude: number;
  longitude: number;
  address: string;
  description: string;
  severity: SeverityLevel;
  assigned_team_id?: string;
  assigned_team_name?: string;
  status: SosStatus;
  delivered_to_backend: boolean;
  is_demo?: boolean;
  created_at: string;
  updated_at: string;
}

export interface DisasterMediaItem {
  uri: string;
  type: 'image' | 'video';
  name?: string;
}

export interface DisasterReport {
  report_id: string;
  report_code: string;
  user_id: string;
  reporter_name: string;
  disaster_type: DisasterCategory;
  description: string;
  media_urls: string[];
  media_items?: DisasterMediaItem[];
  latitude: number;
  longitude: number;
  address: string;
  severity: SeverityLevel;
  verification_status: VerificationStatus;
  is_demo?: boolean;
  created_at: string;
}

export interface Shelter {
  shelter_id: string;
  shelter_name: string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  available_capacity: number;
  facilities: ShelterFacility[];
  family_friendly: boolean;
  contact_number: string;
  is_demo?: boolean;
}

export interface DisasterAlert {
  alert_id: string;
  title: string;
  description: string;
  disaster_type: AlertCategory;
  affected_area: string;
  severity: SeverityLevel;
  source: string;
  safety_instructions: string[];
  start_time: string;
  end_time?: string;
  is_demo?: boolean;
}

export interface RescueTeam {
  team_id: string;
  team_name: string;
  members: string[];
  current_location: Coordinates;
  base_area: string;
  availability_status: AvailabilityStatus;
  assigned_requests: string[];
  contact_phone: string;
  is_demo?: boolean;
}

export interface VolunteerProfile {
  volunteer_id: string;
  user_id: string;
  full_name: string;
  skills: VolunteerSkill[];
  availability: AvailabilityStatus;
  current_location: Coordinates;
  tasks_completed: number;
  is_demo?: boolean;
}

export interface VolunteerTask {
  task_id: string;
  title: string;
  description: string;
  area: string;
  required_skill: VolunteerSkill;
  urgency: SeverityLevel;
  status: 'open' | 'accepted' | 'completed';
  assigned_to_user_id?: string;
  created_at: string;
  is_demo?: boolean;
}

export interface MapFacility {
  id: string;
  name: string;
  type: 'hospital' | 'police' | 'safe_zone' | 'blocked_road';
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  note?: string;
  is_demo?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  priority: SeverityLevel;
  category: 'alert' | 'sos' | 'report' | 'system';
  related_id?: string;
  read: boolean;
  created_at: string;
  is_demo?: boolean;
}

export interface WeatherInfo {
  temperatureC: number;
  condition: string;
  humidity: number;
  windKmh: number;
  locationName: string;
  icon: string;
  source: 'openweather' | 'demo';
}

export interface NotificationPreferences {
  criticalAlerts: true; // Always locked true for life safety
  highPriorityAlerts: boolean;
  weatherWarnings: boolean;
  reportStatusUpdates: boolean;
  rescueUpdates: boolean;
  volunteerOpportunities: boolean;
}

export interface SafetyChecklistItem {
  id: string;
  label: Record<LanguageCode, string>;
}

export interface SafetyGuideline {
  id: string;
  category: string;
  icon: string;
  color: string;
  title: Record<LanguageCode, string>;
  summary: Record<LanguageCode, string>;
  before: string[];
  during: string[];
  after: string[];
  precautions: string[];
  checklist: SafetyChecklistItem[];
}

export interface DataModeInfo {
  mode: 'supabase' | 'demo';
  supabaseConfigured: boolean;
  weatherConfigured: boolean;
  pushConfigured: boolean;
  message: string;
}

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  OtpVerification: { phone: string; fullName?: string; role?: UserRole };
  MainTabs: undefined;
  Sos: { preselectedCategory?: EmergencyCategory } | undefined;
  SosConfirmation: { requestId: string };
  ShelterFinder: undefined;
  AlertDetails: { alertId: string };
  RescueDashboard: undefined;
  VolunteerDashboard: undefined;
  SafetyGuidelines: { initialCategoryId?: string } | undefined;
  Settings: undefined;
  Notifications: undefined;
  AdminDashboard: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  DisasterMap: { focusLat?: number; focusLng?: number; filter?: string } | undefined;
  Report: undefined;
  Alerts: undefined;
  Profile: undefined;
};
