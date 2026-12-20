import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Badge, Card, Chip, DemoBanner, EmptyState } from '../components/UI';
import { SHELTER_FACILITY_META } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { RADIUS, SPACING } from '../theme';
import { callPhoneNumber, haversineDistanceKm, openDirections } from '../utils/format';

type ShelterFilter = 'nearest' | 'available' | 'medical' | 'family';

export function ShelterFinderScreen() {
  const { colors, t, fontScale } = useApp();
  const { shelters, userCoords } = useData();
  const [filter, setFilter] = useState<ShelterFilter>('nearest');

  const items = useMemo(() => {
    const withDist = shelters.map((s) => ({
      ...s,
      distance: haversineDistanceKm(
        userCoords.latitude,
        userCoords.longitude,
        s.latitude,
        s.longitude
      ),
    }));

    const filtered = withDist.filter((s) => {
      if (filter === 'available') return s.available_capacity > 0;
      if (filter === 'medical') return s.facilities.includes('medical');
      if (filter === 'family') return s.family_friendly;
      return true;
    });

    return filtered.sort((a, b) =>
      filter === 'available'
        ? b.available_capacity - a.available_capacity
        : a.distance - b.distance
    );
  }, [shelters, userCoords, filter]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <DemoBanner />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <Chip
            label={t.shelters.nearest}
            icon="map-marker-distance"
            selected={filter === 'nearest'}
            onPress={() => setFilter('nearest')}
          />
          <Chip
            label={t.shelters.available}
            icon="bed"
            selected={filter === 'available'}
            onPress={() => setFilter('available')}
          />
          <Chip
            label={t.shelters.medical}
            icon="medical-bag"
            selected={filter === 'medical'}
            onPress={() => setFilter('medical')}
          />
          <Chip
            label={t.shelters.familyFriendly}
            icon="account-group"
            selected={filter === 'family'}
            onPress={() => setFilter('family')}
          />
        </ScrollView>

        {items.length === 0 ? (
          <EmptyState icon="home-search" title="No shelters match this filter" />
        ) : (
          items.map((s) => {
            const pct = s.capacity > 0 ? Math.round(((s.capacity - s.available_capacity) / s.capacity) * 100) : 0;
            const barColor = s.available_capacity > 100 ? colors.success : s.available_capacity > 30 ? colors.warning : colors.danger;
            return (
              <Card key={s.shelter_id} style={{ marginBottom: SPACING.md }}>
                <View style={styles.rowBetween}>
                  <Text
                    style={[styles.name, { color: colors.text, fontSize: 16 * fontScale, flex: 1 }]}
                  >
                    {s.shelter_name}
                  </Text>
                  <Badge
                    label={`${s.distance} km`}
                    color={colors.info}
                  />
                </View>
                <Text style={[styles.addr, { color: colors.textMuted }]}>{s.address}</Text>

                {/* Capacity bar */}
                <View style={styles.capRow}>
                  <Text style={[styles.capText, { color: colors.textSecondary }]}>
                    Available: <Text style={{ color: barColor, fontWeight: '800' }}>{s.available_capacity}</Text> / {s.capacity}
                  </Text>
                  <Text style={[styles.capText, { color: colors.textMuted }]}>{pct}% occupied</Text>
                </View>
                <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}>
                  <View style={[styles.barFill, { width: `${Math.min(100, pct)}%`, backgroundColor: barColor }]} />
                </View>

                {/* Facilities */}
                <View style={styles.facWrap}>
                  {s.facilities.map((fac) => {
                    const meta = SHELTER_FACILITY_META[fac];
                    return (
                      <View key={fac} style={[styles.facChip, { backgroundColor: colors.surfaceAlt }]}>
                        <MaterialCommunityIcons
                          name={meta.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                          size={13}
                          color={colors.textSecondary}
                        />
                        <Text style={[styles.facText, { color: colors.textSecondary }]}>
                          {meta.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.btnRow}>
                  <TouchableOpacity
                    onPress={() => openDirections(s.latitude, s.longitude, s.shelter_name)}
                    style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
                  >
                    <MaterialCommunityIcons name="directions" size={16} color="#FFFFFF" />
                    <Text style={styles.actionText}>{t.common.directions}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => callPhoneNumber(s.contact_number)}
                    style={[styles.actionBtn, { backgroundColor: colors.success }]}
                  >
                    <MaterialCommunityIcons name="phone" size={16} color="#FFFFFF" />
                    <Text style={styles.actionText}>{t.common.callNow}</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  filterRow: { gap: 8, marginBottom: SPACING.md },
  rowBetween: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  name: { fontWeight: '800' },
  addr: { fontSize: 13, marginTop: 3 },
  capRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.md },
  capText: { fontSize: 12, fontWeight: '600' },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 6 },
  barFill: { height: '100%', borderRadius: 4 },
  facWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: SPACING.md },
  facChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  facText: { fontSize: 11, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: SPACING.md },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  actionText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
