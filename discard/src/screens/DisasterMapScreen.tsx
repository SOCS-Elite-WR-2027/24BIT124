import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DisasterMapView, UnifiedMapPin } from '../components/DisasterMapView';
import { Badge, Card, Chip } from '../components/UI';
import { DISASTER_CATEGORIES } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, RADIUS, SPACING } from '../theme';
import { Coordinates } from '../types';
import { callPhoneNumber, openDirections } from '../utils/format';

type FilterKey = 'all' | 'disasters' | 'shelters' | 'hospitals' | 'police' | 'rescue' | 'blocked';

export function DisasterMapScreen() {
  const { colors, t, isDemoMode } = useApp();
  const { userCoords, refreshLocation, disasterReports, shelters, facilities, rescueTeams } =
    useData();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');
  const [zoom, setZoom] = useState(2);
  const [focusCoords, setFocusCoords] = useState<Coordinates | null>(null);
  const [selectedPin, setSelectedPin] = useState<UnifiedMapPin | null>(null);

  const allPins = useMemo<UnifiedMapPin[]>(() => {
    const pins: UnifiedMapPin[] = [];

    disasterReports.forEach((r) => {
      if (r.verification_status === 'rejected') return;
      const meta = DISASTER_CATEGORIES.find((c) => c.value === r.disaster_type);
      const isVerified = r.verification_status === 'verified';
      pins.push({
        id: `rep-${r.report_id}`,
        title: `${meta?.label || r.disaster_type} (${isVerified ? 'Verified' : 'Unverified'})`,
        subtitle: `${r.address} • Severity: ${r.severity.toUpperCase()}`,
        category: isVerified ? 'disaster_verified' : 'disaster_unverified',
        color: isVerified ? getSeverityColor(r.severity, colors) : '#9E9E9E',
        latitude: r.latitude,
        longitude: r.longitude,
        severityRadiusMeters: isVerified
          ? r.severity === 'critical'
            ? 1400
            : r.severity === 'high'
            ? 900
            : 500
          : undefined,
        isDemo: r.is_demo,
        verified: isVerified,
      });
    });

    shelters.forEach((s) => {
      pins.push({
        id: `sh-${s.shelter_id}`,
        title: s.shelter_name,
        subtitle: `${s.available_capacity}/${s.capacity} open • ${s.address}`,
        category: 'shelter',
        color: '#2EAD65',
        latitude: s.latitude,
        longitude: s.longitude,
        phone: s.contact_number,
        isDemo: s.is_demo,
        verified: true,
      });
    });

    facilities.forEach((f) => {
      pins.push({
        id: `fac-${f.id}`,
        title: f.name,
        subtitle: `${f.note || f.address}`,
        category:
          f.type === 'hospital'
            ? 'hospital'
            : f.type === 'police'
            ? 'police'
            : f.type === 'safe_zone'
            ? 'safe_zone'
            : 'blocked_road',
        color:
          f.type === 'hospital'
            ? '#E53935'
            : f.type === 'police'
            ? '#1E88E5'
            : f.type === 'safe_zone'
            ? '#00897B'
            : '#5D4037',
        latitude: f.latitude,
        longitude: f.longitude,
        phone: f.phone,
        isDemo: f.is_demo,
        verified: true,
      });
    });

    rescueTeams.forEach((team) => {
      pins.push({
        id: `team-${team.team_id}`,
        title: team.team_name,
        subtitle: `Status: ${team.availability_status.toUpperCase()} • ${team.base_area}`,
        category: 'rescue_team',
        color: '#FF9800',
        latitude: team.current_location.latitude,
        longitude: team.current_location.longitude,
        phone: team.contact_phone,
        isDemo: team.is_demo,
        verified: true,
      });
    });

    return pins;
  }, [disasterReports, shelters, facilities, rescueTeams, colors]);

  const filteredPins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPins.filter((pin) => {
      const matchFilter =
        filter === 'all'
          ? true
          : filter === 'disasters'
          ? pin.category === 'disaster_verified' || pin.category === 'disaster_unverified'
          : filter === 'shelters'
          ? pin.category === 'shelter' || pin.category === 'safe_zone'
          : filter === 'hospitals'
          ? pin.category === 'hospital'
          : filter === 'police'
          ? pin.category === 'police'
          : filter === 'rescue'
          ? pin.category === 'rescue_team'
          : pin.category === 'blocked_road';

      const matchQuery =
        !q ||
        pin.title.toLowerCase().includes(q) ||
        pin.subtitle.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });
  }, [allPins, filter, search]);

  const filters: Array<{ key: FilterKey; label: string; icon: string }> = [
    { key: 'all', label: t.common.all, icon: 'layers' },
    { key: 'disasters', label: 'Disasters', icon: 'alert-octagon' },
    { key: 'shelters', label: 'Shelters', icon: 'home-heart' },
    { key: 'hospitals', label: 'Hospitals', icon: 'hospital-box' },
    { key: 'police', label: 'Police', icon: 'shield-account' },
    { key: 'rescue', label: 'Rescue', icon: 'ambulance' },
    { key: 'blocked', label: 'Blocked', icon: 'road-variant' },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Search + filter overlay header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="magnify" size={18} color={colors.textMuted} />
          <TextInput
            placeholder="Search shelters, hazards, roads..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {filters.map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              icon={f.icon}
              selected={filter === f.key}
              onPress={() => setFilter(f.key)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Map Body */}
      <View style={{ flex: 1, position: 'relative' }}>
        <DisasterMapView
          pins={filteredPins}
          userCoords={userCoords}
          selectedPinId={selectedPin?.id}
          onSelectPin={(pin) => {
            setSelectedPin(pin);
            setFocusCoords({ latitude: pin.latitude, longitude: pin.longitude });
          }}
          zoomLevel={zoom}
          focusCoords={focusCoords}
        />

        {/* Verification / Demo legend */}
        <View style={[styles.legendBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#E53935' }]} />
            <Text style={[styles.legendText, { color: colors.text }]}>Verified Hazard</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#9E9E9E' }]} />
            <Text style={[styles.legendText, { color: colors.text }]}>Unverified Report</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#2EAD65' }]} />
            <Text style={[styles.legendText, { color: colors.text }]}>Shelter</Text>
          </View>
          {isDemoMode ? <Badge label="DEMO DATA" color={colors.warning} /> : null}
        </View>

        {/* Zoom & Recenter Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            onPress={() => setZoom((z) => Math.min(5, z + 1))}
            style={[styles.ctrlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Zoom in"
          >
            <MaterialCommunityIcons name="plus" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setZoom((z) => Math.max(1, z - 1))}
            style={[styles.ctrlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Zoom out"
          >
            <MaterialCommunityIcons name="minus" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={async () => {
              const res = await refreshLocation();
              setFocusCoords(res.coords);
            }}
            style={[styles.ctrlBtn, { backgroundColor: colors.primary, borderColor: colors.primary }]}
            accessibilityLabel="Center on my location"
          >
            <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Selected pin details card */}
        {selectedPin ? (
          <View style={styles.sheetWrap}>
            <Card>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 6, marginBottom: 4 }}>
                    <Badge
                      label={selectedPin.verified ? t.common.verified : t.common.unverified}
                      color={selectedPin.verified ? colors.success : colors.warning}
                    />
                    {selectedPin.isDemo ? <Badge label="DEMO" color={colors.info} /> : null}
                  </View>
                  <Text style={[styles.pinTitle, { color: colors.text }]}>{selectedPin.title}</Text>
                  <Text style={[styles.pinSub, { color: colors.textSecondary }]}>
                    {selectedPin.subtitle}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedPin(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <View style={styles.pinActions}>
                <TouchableOpacity
                  onPress={() => openDirections(selectedPin.latitude, selectedPin.longitude, selectedPin.title)}
                  style={[styles.pinActionBtn, { backgroundColor: colors.secondary }]}
                >
                  <MaterialCommunityIcons name="directions" size={16} color="#FFFFFF" />
                  <Text style={styles.pinActionText}>{t.common.directions}</Text>
                </TouchableOpacity>
                {selectedPin.phone ? (
                  <TouchableOpacity
                    onPress={() => callPhoneNumber(selectedPin.phone!)}
                    style={[styles.pinActionBtn, { backgroundColor: colors.success }]}
                  >
                    <MaterialCommunityIcons name="phone" size={16} color="#FFFFFF" />
                    <Text style={styles.pinActionText}>{t.common.callNow}</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </Card>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  chipRow: { gap: 8, paddingBottom: 2 },
  legendBar: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 64,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    opacity: 0.94,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontWeight: '600' },
  controls: {
    position: 'absolute',
    top: 10,
    right: 10,
    gap: 8,
  },
  ctrlBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  sheetWrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 86,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  pinTitle: { fontSize: 15, fontWeight: '800' },
  pinSub: { fontSize: 12, marginTop: 2 },
  pinActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  pinActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  pinActionText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
