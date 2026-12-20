import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_LOCATION, EMERGENCY_NUMBERS, STORAGE_KEYS } from '../constants';
import { createInitialDemoDatabase, DemoDatabase } from '../data/demoData';
import { requestAndGetCurrentLocation } from '../services/location';
import { scheduleLocalEmergencyNotification } from '../services/notifications';
import { getSupabaseClient } from '../services/supabase';
import { fetchWeather } from '../services/weather';
import {
  AlertCategory,
  AppNotification,
  AvailabilityStatus,
  Coordinates,
  DisasterAlert,
  DisasterCategory,
  DisasterMediaItem,
  DisasterReport,
  EmergencyCategory,
  EmergencyRequest,
  MapFacility,
  RescueTeam,
  SeverityLevel,
  Shelter,
  SosStatus,
  UserProfile,
  UserRole,
  VerificationStatus,
  VolunteerProfile,
  VolunteerSkill,
  VolunteerTask,
  WeatherInfo,
} from '../types';
import { uploadDisasterMedia } from '../services/media';
import { generateId, generateReportCode } from '../utils/format';

interface DataContextValue {
  db: DemoDatabase;
  loading: boolean;
  userCoords: Coordinates;
  userAddress: string;
  locationPermissionGranted: boolean;
  locationError?: string;
  refreshLocation: () => Promise<{ coords: Coordinates; address: string; granted: boolean; error?: string }>;
  weather: WeatherInfo | null;
  unreadNotificationsCount: number;
  checkedChecklistIds: Record<string, boolean>;
  toggleChecklistItem: (itemId: string) => Promise<void>;
  submitSosRequest: (params: {
    user: UserProfile;
    emergency_type: EmergencyCategory;
    latitude: number;
    longitude: number;
    address: string;
    description: string;
    severity: SeverityLevel;
  }) => Promise<EmergencyRequest>;
  updateSosStatus: (
    requestId: string,
    status: SosStatus,
    assignedTeamId?: string
  ) => Promise<void>;
  submitDisasterReport: (params: {
    user: UserProfile;
    disaster_type: DisasterCategory;
    description: string;
    mediaItems: DisasterMediaItem[];
    latitude: number;
    longitude: number;
    address: string;
    severity: SeverityLevel;
  }) => Promise<DisasterReport>;
  verifyDisasterReport: (reportId: string, status: VerificationStatus) => Promise<void>;
  createDisasterAlert: (params: {
    title: string;
    description: string;
    disaster_type: AlertCategory;
    affected_area: string;
    severity: SeverityLevel;
    source: string;
    safety_instructions: string[];
  }) => Promise<DisasterAlert>;
  updateShelterCapacity: (shelterId: string, availableCapacity: number) => Promise<void>;
  updateRescueTeamStatus: (teamId: string, status: AvailabilityStatus) => Promise<void>;
  registerOrUpdateVolunteer: (params: {
    user: UserProfile;
    skills: VolunteerSkill[];
    availability: AvailabilityStatus;
  }) => Promise<void>;
  updateVolunteerTaskStatus: (
    taskId: string,
    status: 'open' | 'accepted' | 'completed',
    userId?: string
  ) => Promise<void>;
  updateManagedUserRole: (userId: string, role: UserRole) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  resetDemoDatabase: () => Promise<void>;
  // Convenience selectors
  emergencyRequests: EmergencyRequest[];
  disasterReports: DisasterReport[];
  shelters: Shelter[];
  alerts: DisasterAlert[];
  rescueTeams: RescueTeam[];
  volunteers: VolunteerProfile[];
  volunteerTasks: VolunteerTask[];
  facilities: MapFacility[];
  notifications: AppNotification[];
  managedUsers: UserProfile[];
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

type SupabaseRow = Record<string, unknown>;

function asText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (value == null) return fallback;
  return String(value);
}

function asNumber(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asTextArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => asText(item)).filter((item) => item.length > 0);
  }
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => asText(item)).filter((item) => item.length > 0);
      }
    } catch {
      // Treat malformed JSONB as an empty list.
    }
  }
  return [];
}

function asIso(value: unknown, fallback = new Date().toISOString()): string {
  return asText(value, fallback);
}

function mapAlertRow(row: SupabaseRow): DisasterAlert {
  return {
    alert_id: asText(row.alert_id),
    title: asText(row.title, 'Disaster alert'),
    description: asText(row.description),
    disaster_type: asText(row.disaster_type, 'other') as AlertCategory,
    affected_area: asText(row.affected_area, 'Area not specified'),
    severity: asText(row.severity, 'medium') as SeverityLevel,
    source: asText(row.source, 'Official source'),
    safety_instructions: asTextArray(row.safety_instructions),
    start_time: asIso(row.start_time),
    end_time: row.end_time ? asIso(row.end_time) : undefined,
    is_demo: false,
  };
}

function mapShelterRow(row: SupabaseRow): Shelter {
  return {
    shelter_id: asText(row.shelter_id),
    shelter_name: asText(row.shelter_name, 'Unnamed shelter'),
    address: asText(row.address, 'Address not provided'),
    latitude: asNumber(row.latitude, DEFAULT_LOCATION.latitude),
    longitude: asNumber(row.longitude, DEFAULT_LOCATION.longitude),
    capacity: asNumber(row.capacity, 0),
    available_capacity: asNumber(row.available_capacity, 0),
    facilities: asTextArray(row.facilities) as Shelter['facilities'],
    family_friendly: row.family_friendly !== false,
    contact_number: asText(row.contact_number, 'Not provided'),
    is_demo: false,
  };
}

function mapReportRow(row: SupabaseRow): DisasterReport {
  return {
    report_id: asText(row.report_id),
    report_code: asText(row.report_code, asText(row.report_id).slice(0, 8).toUpperCase()),
    user_id: asText(row.user_id),
    reporter_name: asText(row.reporter_name, 'Verified reporter'),
    disaster_type: asText(row.disaster_type, 'other') as DisasterCategory,
    description: asText(row.description),
    media_urls: asTextArray(row.media_urls),
    latitude: asNumber(row.latitude, DEFAULT_LOCATION.latitude),
    longitude: asNumber(row.longitude, DEFAULT_LOCATION.longitude),
    address: asText(row.address, 'Location not provided'),
    severity: asText(row.severity, 'medium') as SeverityLevel,
    verification_status: asText(row.verification_status, 'pending') as VerificationStatus,
    is_demo: false,
    created_at: asIso(row.created_at),
  };
}

function mapEmergencyRequestRow(row: SupabaseRow): EmergencyRequest {
  return {
    request_id: asText(row.request_id),
    user_id: asText(row.user_id),
    requester_name: asText(row.requester_name, 'Emergency caller'),
    requester_phone: asText(row.requester_phone, 'Not provided'),
    emergency_type: asText(row.emergency_type, 'other') as EmergencyCategory,
    latitude: asNumber(row.latitude, DEFAULT_LOCATION.latitude),
    longitude: asNumber(row.longitude, DEFAULT_LOCATION.longitude),
    address: asText(row.address, 'Location not provided'),
    description: asText(row.description),
    severity: asText(row.severity, 'high') as SeverityLevel,
    assigned_team_id: row.assigned_team_id ? asText(row.assigned_team_id) : undefined,
    assigned_team_name: row.assigned_team_name ? asText(row.assigned_team_name) : undefined,
    status: asText(row.status, 'submitted') as SosStatus,
    delivered_to_backend: true,
    is_demo: false,
    created_at: asIso(row.created_at),
    updated_at: asIso(row.updated_at, asIso(row.created_at)),
  };
}

function mapRescueTeamRow(row: SupabaseRow): RescueTeam {
  return {
    team_id: asText(row.team_id),
    team_name: asText(row.team_name, 'Unnamed rescue team'),
    members: asTextArray(row.members),
    current_location: {
      latitude: asNumber(row.current_latitude, DEFAULT_LOCATION.latitude),
      longitude: asNumber(row.current_longitude, DEFAULT_LOCATION.longitude),
    },
    base_area: asText(row.base_area, 'Field operations'),
    availability_status: asText(row.availability_status, 'available') as AvailabilityStatus,
    assigned_requests: asTextArray(row.assigned_requests),
    contact_phone: asText(row.contact_phone, 'Not provided'),
    is_demo: false,
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DemoDatabase>(() => createInitialDemoDatabase());
  const [loading, setLoading] = useState(true);
  const [userCoords, setUserCoords] = useState<Coordinates>({
    latitude: DEFAULT_LOCATION.latitude,
    longitude: DEFAULT_LOCATION.longitude,
  });
  const [userAddress, setUserAddress] = useState(DEFAULT_LOCATION.label);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [locationError, setLocationError] = useState<string | undefined>();
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [checkedChecklistIds, setCheckedChecklistIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [rawDb, rawChecklist] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.DEMO_DB),
          AsyncStorage.getItem(STORAGE_KEYS.CHECKLIST),
        ]);

        if (rawChecklist && mounted) {
          try {
            setCheckedChecklistIds(JSON.parse(rawChecklist));
          } catch {
            // ignore corrupt checklist cache
          }
        }

        const supabase = getSupabaseClient();
        if (supabase) {
          const [alertsRes, sheltersRes, reportsRes, sosRes, teamsRes] = await Promise.all([
            supabase.from('disaster_alerts').select('*').order('created_at', { ascending: false }),
            supabase.from('shelters').select('*'),
            supabase.from('disaster_reports').select('*').order('created_at', { ascending: false }),
            supabase.from('emergency_requests').select('*').order('created_at', { ascending: false }),
            supabase.from('rescue_teams').select('*'),
          ]);

          if (mounted) {
            const seed = createInitialDemoDatabase();
            const rescueTeams = ((teamsRes.data as SupabaseRow[] | null) || []).map(
              mapRescueTeamRow
            );
            const emergencyRequests = ((sosRes.data as SupabaseRow[] | null) || []).map(
              mapEmergencyRequestRow
            );

            // The backend stores only assigned_team_id. Resolve the display name from teams.
            emergencyRequests.forEach((request) => {
              if (request.assigned_team_id && !request.assigned_team_name) {
                const team = rescueTeams.find((t) => t.team_id === request.assigned_team_id);
                if (team) request.assigned_team_name = team.team_name;
              }
            });

            setDb({
              ...seed,
              alerts: ((alertsRes.data as SupabaseRow[] | null) || []).map(mapAlertRow),
              shelters: ((sheltersRes.data as SupabaseRow[] | null) || []).map(mapShelterRow),
              disasterReports: ((reportsRes.data as SupabaseRow[] | null) || []).map(
                mapReportRow
              ),
              emergencyRequests,
              rescueTeams,
            });
          }
        } else if (rawDb && mounted) {
          try {
            setDb(JSON.parse(rawDb) as DemoDatabase);
          } catch {
            const fresh = createInitialDemoDatabase();
            setDb(fresh);
            await AsyncStorage.setItem(STORAGE_KEYS.DEMO_DB, JSON.stringify(fresh));
          }
        }

        // Load initial weather using default coordinates without nagging for location on launch
        const w = await fetchWeather(
          { latitude: DEFAULT_LOCATION.latitude, longitude: DEFAULT_LOCATION.longitude },
          'Chennai'
        );
        if (mounted) setWeather(w);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const persistDb = async (next: DemoDatabase) => {
    setDb(next);
    if (!getSupabaseClient()) {
      await AsyncStorage.setItem(STORAGE_KEYS.DEMO_DB, JSON.stringify(next));
    }
  };

  const refreshLocation = async () => {
    const result = await requestAndGetCurrentLocation();
    setUserCoords(result.coords);
    setUserAddress(result.address);
    setLocationPermissionGranted(result.permissionGranted);
    setLocationError(result.error);
    fetchWeather(result.coords, result.address).then(setWeather).catch(() => {});
    return {
      coords: result.coords,
      address: result.address,
      granted: result.permissionGranted,
      error: result.error,
    };
  };

  const toggleChecklistItem = async (itemId: string) => {
    const next = { ...checkedChecklistIds, [itemId]: !checkedChecklistIds[itemId] };
    setCheckedChecklistIds(next);
    await AsyncStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(next));
  };

  const submitSosRequest: DataContextValue['submitSosRequest'] = async (params) => {
    const nowIso = new Date().toISOString();
    const supabase = getSupabaseClient();
    let delivered = false;
    let requestId = generateId('sos');

    if (supabase) {
      const { data, error } = await supabase
        .from('emergency_requests')
        .insert({
          user_id: params.user.user_id,
          emergency_type: params.emergency_type,
          latitude: params.latitude,
          longitude: params.longitude,
          address: params.address,
          description: params.description,
          severity: params.severity,
          status: 'submitted',
        })
        .select()
        .single();
      if (error) {
        throw new Error(`Could not deliver SOS to backend: ${error.message}`);
      }
      delivered = true;
      requestId = (data as { request_id: string }).request_id;
    }

    const created: EmergencyRequest = {
      request_id: requestId,
      user_id: params.user.user_id,
      requester_name: params.user.full_name,
      requester_phone: params.user.phone || 'Not provided',
      emergency_type: params.emergency_type,
      latitude: params.latitude,
      longitude: params.longitude,
      address: params.address,
      description: params.description,
      severity: params.severity,
      status: 'submitted',
      delivered_to_backend: delivered,
      is_demo: !delivered,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const newNotif: AppNotification = {
      id: generateId('notif'),
      title: delivered ? 'SOS Stored in Backend' : 'SOS Saved Locally (Demo Only)',
      body: delivered
        ? `Emergency request ${requestId.slice(0, 12)} was stored in the connected backend. This does not confirm responder dispatch.`
        : `Backend is NOT connected. Call ${EMERGENCY_NUMBERS[0].number} or your local emergency number directly for real emergencies.`,
      priority: 'critical',
      category: 'sos',
      related_id: requestId,
      read: false,
      created_at: nowIso,
      is_demo: !delivered,
    };

    await persistDb({
      ...db,
      emergencyRequests: [created, ...db.emergencyRequests],
      notifications: [newNotif, ...db.notifications],
    });

    await scheduleLocalEmergencyNotification(newNotif.title, newNotif.body);
    return created;
  };

  const updateSosStatus: DataContextValue['updateSosStatus'] = async (
    requestId,
    status,
    assignedTeamId
  ) => {
    const team = assignedTeamId
      ? db.rescueTeams.find((t) => t.team_id === assignedTeamId)
      : undefined;

    const supabase = getSupabaseClient();
    if (supabase) {
      const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
      if (assignedTeamId) patch.assigned_team_id = assignedTeamId;
      await supabase.from('emergency_requests').update(patch).eq('request_id', requestId);
    }

    const updatedRequests = db.emergencyRequests.map((r) =>
      r.request_id === requestId
        ? {
            ...r,
            status,
            assigned_team_id: assignedTeamId ?? r.assigned_team_id,
            assigned_team_name: team ? team.team_name : r.assigned_team_name,
            updated_at: new Date().toISOString(),
          }
        : r
    );

    const updatedTeams = assignedTeamId
      ? db.rescueTeams.map((t) =>
          t.team_id === assignedTeamId
            ? {
                ...t,
                availability_status: (status === 'completed' ? 'available' : 'busy') as AvailabilityStatus,
                assigned_requests: Array.from(new Set([...t.assigned_requests, requestId])),
              }
            : t
        )
      : db.rescueTeams;

    const notif: AppNotification = {
      id: generateId('notif'),
      title: `SOS Status Updated: ${status.replace('_', ' ').toUpperCase()}`,
      body: team
        ? `${team.team_name} assigned to request ${requestId.slice(-6)}.`
        : `Request ${requestId.slice(-6)} marked as ${status.replace('_', ' ')}.`,
      priority: 'high',
      category: 'sos',
      related_id: requestId,
      read: false,
      created_at: new Date().toISOString(),
      is_demo: !supabase,
    };

    await persistDb({
      ...db,
      emergencyRequests: updatedRequests,
      rescueTeams: updatedTeams,
      notifications: [notif, ...db.notifications],
    });
  };

  const submitDisasterReport: DataContextValue['submitDisasterReport'] = async (params) => {
    const reportCode = generateReportCode();
    const nowIso = new Date().toISOString();
    const mediaUrls = await uploadDisasterMedia(params.mediaItems, params.user.user_id);

    const supabase = getSupabaseClient();
    let reportId = generateId('rep');
    if (supabase) {
      const { data, error } = await supabase
        .from('disaster_reports')
        .insert({
          report_code: reportCode,
          user_id: params.user.user_id,
          disaster_type: params.disaster_type,
          description: params.description,
          media_urls: mediaUrls,
          latitude: params.latitude,
          longitude: params.longitude,
          address: params.address,
          severity: params.severity,
          verification_status: 'pending',
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      reportId = (data as { report_id: string }).report_id;
    }

    const report: DisasterReport = {
      report_id: reportId,
      report_code: reportCode,
      user_id: params.user.user_id,
      reporter_name: params.user.full_name,
      disaster_type: params.disaster_type,
      description: params.description,
      media_urls: mediaUrls,
      media_items: params.mediaItems,
      latitude: params.latitude,
      longitude: params.longitude,
      address: params.address,
      severity: params.severity,
      verification_status: 'pending',
      is_demo: !supabase,
      created_at: nowIso,
    };

    const notif: AppNotification = {
      id: generateId('notif'),
      title: `Report Submitted: ${reportCode}`,
      body: 'Pending administrator verification before appearing as verified on the map.',
      priority: 'medium',
      category: 'report',
      related_id: reportId,
      read: false,
      created_at: nowIso,
      is_demo: !supabase,
    };

    await persistDb({
      ...db,
      disasterReports: [report, ...db.disasterReports],
      notifications: [notif, ...db.notifications],
    });

    return report;
  };

  const verifyDisasterReport = async (reportId: string, status: VerificationStatus) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase
        .from('disaster_reports')
        .update({ verification_status: status })
        .eq('report_id', reportId);
    }
    const target = db.disasterReports.find((r) => r.report_id === reportId);
    const updated = db.disasterReports.map((r) =>
      r.report_id === reportId ? { ...r, verification_status: status } : r
    );
    const notif: AppNotification = {
      id: generateId('notif'),
      title: `Report ${status === 'verified' ? 'Verified' : 'Updated'}: ${target?.report_code || ''}`,
      body: `Administrator marked report as ${status}.`,
      priority: status === 'verified' ? 'high' : 'low',
      category: 'report',
      related_id: reportId,
      read: false,
      created_at: new Date().toISOString(),
      is_demo: !supabase,
    };
    await persistDb({
      ...db,
      disasterReports: updated,
      notifications: [notif, ...db.notifications],
    });
  };

  const createDisasterAlert: DataContextValue['createDisasterAlert'] = async (params) => {
    const nowIso = new Date().toISOString();
    const supabase = getSupabaseClient();
    let alertId = generateId('alert');

    if (supabase) {
      const { data, error } = await supabase
        .from('disaster_alerts')
        .insert({
          title: params.title,
          description: params.description,
          disaster_type: params.disaster_type,
          affected_area: params.affected_area,
          severity: params.severity,
          source: params.source,
          safety_instructions: params.safety_instructions,
          start_time: nowIso,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      alertId = (data as { alert_id: string }).alert_id;
    }

    const alert: DisasterAlert = {
      alert_id: alertId,
      ...params,
      start_time: nowIso,
      is_demo: !supabase,
    };

    const notif: AppNotification = {
      id: generateId('notif'),
      title: `${params.severity.toUpperCase()}: ${params.title}`,
      body: params.affected_area,
      priority: params.severity,
      category: 'alert',
      related_id: alertId,
      read: false,
      created_at: nowIso,
      is_demo: !supabase,
    };

    await persistDb({
      ...db,
      alerts: [alert, ...db.alerts],
      notifications: [notif, ...db.notifications],
    });

    await scheduleLocalEmergencyNotification(notif.title, params.description);
    return alert;
  };

  const updateShelterCapacity = async (shelterId: string, availableCapacity: number) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase
        .from('shelters')
        .update({ available_capacity: availableCapacity })
        .eq('shelter_id', shelterId);
    }
    const updated = db.shelters.map((s) =>
      s.shelter_id === shelterId
        ? { ...s, available_capacity: Math.max(0, Math.min(s.capacity, availableCapacity)) }
        : s
    );
    await persistDb({ ...db, shelters: updated });
  };

  const updateRescueTeamStatus = async (teamId: string, status: AvailabilityStatus) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase
        .from('rescue_teams')
        .update({ availability_status: status })
        .eq('team_id', teamId);
    }
    const updated = db.rescueTeams.map((t) =>
      t.team_id === teamId ? { ...t, availability_status: status } : t
    );
    await persistDb({ ...db, rescueTeams: updated });
  };

  const registerOrUpdateVolunteer: DataContextValue['registerOrUpdateVolunteer'] = async ({
    user,
    skills,
    availability,
  }) => {
    const existing = db.volunteers.find((v) => v.user_id === user.user_id);
    const updatedList = existing
      ? db.volunteers.map((v) =>
          v.user_id === user.user_id ? { ...v, skills, availability } : v
        )
      : [
          {
            volunteer_id: generateId('vol'),
            user_id: user.user_id,
            full_name: user.full_name,
            skills,
            availability,
            current_location: userCoords,
            tasks_completed: 0,
            is_demo: !getSupabaseClient(),
          },
          ...db.volunteers,
        ];
    await persistDb({ ...db, volunteers: updatedList });
  };

  const updateVolunteerTaskStatus: DataContextValue['updateVolunteerTaskStatus'] = async (
    taskId,
    status,
    userId
  ) => {
    const updatedTasks = db.volunteerTasks.map((t) =>
      t.task_id === taskId
        ? { ...t, status, assigned_to_user_id: status === 'open' ? undefined : userId }
        : t
    );
    const updatedVols =
      status === 'completed' && userId
        ? db.volunteers.map((v) =>
            v.user_id === userId ? { ...v, tasks_completed: v.tasks_completed + 1 } : v
          )
        : db.volunteers;
    await persistDb({ ...db, volunteerTasks: updatedTasks, volunteers: updatedVols });
  };

  const updateManagedUserRole = async (userId: string, role: UserRole) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('users').update({ role }).eq('user_id', userId);
    }
    const updatedUsers = db.users.map((u) => (u.user_id === userId ? { ...u, role } : u));
    await persistDb({ ...db, users: updatedUsers });
  };

  const markNotificationRead = async (id: string) => {
    const updated = db.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    await persistDb({ ...db, notifications: updated });
  };

  const markAllNotificationsRead = async () => {
    const updated = db.notifications.map((n) => ({ ...n, read: true }));
    await persistDb({ ...db, notifications: updated });
  };

  const resetDemoDatabase = async () => {
    const fresh = createInitialDemoDatabase();
    await AsyncStorage.removeItem(STORAGE_KEYS.DEMO_DB);
    await persistDb(fresh);
  };

  const unreadNotificationsCount = db.notifications.filter((n) => !n.read).length;

  return (
    <DataContext.Provider
      value={{
        db,
        loading,
        userCoords,
        userAddress,
        locationPermissionGranted,
        locationError,
        refreshLocation,
        weather,
        unreadNotificationsCount,
        checkedChecklistIds,
        toggleChecklistItem,
        submitSosRequest,
        updateSosStatus,
        submitDisasterReport,
        verifyDisasterReport,
        createDisasterAlert,
        updateShelterCapacity,
        updateRescueTeamStatus,
        registerOrUpdateVolunteer,
        updateVolunteerTaskStatus,
        updateManagedUserRole,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoDatabase,
        emergencyRequests: db.emergencyRequests,
        disasterReports: db.disasterReports,
        shelters: db.shelters,
        alerts: db.alerts,
        rescueTeams: db.rescueTeams,
        volunteers: db.volunteers,
        volunteerTasks: db.volunteerTasks,
        facilities: db.facilities,
        notifications: db.notifications,
        managedUsers: db.users,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
