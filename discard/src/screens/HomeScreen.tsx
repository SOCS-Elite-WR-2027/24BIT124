import React, { useMemo } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Badge, Card, DemoBanner, SectionHeader } from '../components/UI';
import {
  ALERT_CATEGORY_META,
  DISASTER_CATEGORIES,
  EMERGENCY_NUMBERS,
  ROLE_COLORS,
  ROLE_LABELS,
} from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { getSeverityColor, RADIUS, SPACING } from '../theme';
import { MainTabParamList, RootStackParamList } from '../types';
import { callPhoneNumber, formatTimeAgo, haversineDistanceKm } from '../utils/format';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const { user, colors, t, fontScale } = useApp();
  const {
    userCoords,
    userAddress,
    refreshLocation,
    weather,
    alerts,
    shelters,
    facilities,
    disasterReports,
    notifications,
    unreadNotificationsCount,
  } = useData();

  const nearestShelters = useMemo(() => {
    return [...shelters]
      .map((s) => ({
        ...s,
        distance: haversineDistanceKm(
          userCoords.latitude,
          userCoords.longitude,
          s.latitude,
          s.longitude
        ),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 2);
  }, [shelters, userCoords]);

  const hospitals = useMemo(
    () => facilities.filter((f) => f.type === 'hospital').slice(0, 2),
    [facilities]
  );

  const quickActions = [
    {
      label: t.home.emergencySos,
      icon: 'alert-decagram',
      color: colors.primary,
      onPress: () => navigation.navigate('Sos'),
    },
    {
      label: t.home.reportDisaster,
      icon: 'bullhorn',
      color: '#F4511E',
      onPress: () => navigation.navigate('Report'),
    },
    {
      label: t.home.findShelter,
      icon: 'home-heart',
      color: colors.success,
      onPress: () => navigation.navigate('ShelterFinder'),
    },
    {
      label: t.home.requestRescue,
      icon: 'lifebuoy',
      color: '#1E88E5',
      onPress: () => navigation.navigate('Sos', { preselectedCategory: 'trapped' }),
    },
    {
      label: t.home.disasterUpdates,
      icon: 'bell-alert',
      color: '#5E35B1',
      onPress: () => navigation.navigate('Alerts'),
    },
    {
      label: t.home.safetyGuidelines,
      icon: 'book-open-variant',
      color: colors.warning,
      onPress: () => navigation.navigate('SafetyGuidelines'),
    },
  ];

  const roleTarget =
    user?.role === 'admin'
      ? { screen: 'AdminDashboard' as const, label: t.roles.adminDashboard, icon: 'shield-crown' }
      : user?.role === 'rescue_team'
      ? { screen: 'RescueDashboard' as const, label: t.roles.rescueDashboard, icon: 'ambulance' }
      : user?.role === 'volunteer'
      ? {
          screen: 'VolunteerDashboard' as const,
          label: t.roles.volunteerDashboard,
          icon: 'hand-heart',
        }
      : null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.textMuted, fontSize: 12 * fontScale }]}>
              {t.home.greeting}, {user?.full_name.split(' ')[0] || 'Citizen'}
            </Text>
            <TouchableOpacity
              onPress={refreshLocation}
              style={styles.locRow}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="map-marker" size={16} color={colors.primary} />
              <Text
                style={[styles.locText, { color: colors.text, fontSize: 14 * fontScale }]}
                numberOfLines={1}
              >
                {userAddress}
              </Text>
              <MaterialCommunityIcons name="refresh" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Notifications')}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessibilityLabel="Notifications"
          >
            <MaterialCommunityIcons name="bell-outline" size={22} color={colors.text} />
            {unreadNotificationsCount > 0 ? (
              <View style={[styles.notifDot, { backgroundColor: colors.primary }]}>
                <Text style={styles.notifDotText}>
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>

        <DemoBanner />

        {/* Role-specific quick access banner */}
        {roleTarget ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate(roleTarget.screen)}
            style={[
              styles.roleBanner,
              {
                backgroundColor: colors.secondary,
                borderColor: ROLE_COLORS[user!.role],
              },
            ]}
          >
            <MaterialCommunityIcons
              name={roleTarget.icon as keyof typeof MaterialCommunityIcons.glyphMap}
              size={22}
              color={ROLE_COLORS[user!.role]}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.roleBannerLabel}>
                {ROLE_LABELS[user!.role].toUpperCase()} ACCESS
              </Text>
              <Text style={styles.roleBannerTitle}>{roleTarget.label}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}

        {/* Prominent Red Emergency SOS Hero */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => navigation.navigate('Sos')}
          style={[styles.sosHero, { backgroundColor: colors.primary }]}
          accessibilityRole="button"
          accessibilityLabel={t.home.emergencySos}
        >
          <View style={styles.sosHeroLeft}>
            <Text style={[styles.sosHeroTag, { fontSize: 11 * fontScale }]}>
              EMERGENCY RESPONSE
            </Text>
            <Text style={[styles.sosHeroTitle, { fontSize: 23 * fontScale }]}>
              {t.home.emergencySos}
            </Text>
            <Text style={[styles.sosHeroSub, { fontSize: 13 * fontScale }]}>
              {t.home.sosSubtitle}
            </Text>
          </View>
          <View style={styles.sosPulseOuter}>
            <View style={styles.sosPulseInner}>
              <Text style={styles.sosPulseText}>SOS</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Weather summary */}
        {weather ? (
          <Card style={[styles.weatherCard, { marginTop: SPACING.md }]}>
            <View style={styles.weatherLeft}>
              <MaterialCommunityIcons
                name={weather.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                size={36}
                color={colors.info}
              />
              <View>
                <Text style={[styles.weatherTemp, { color: colors.text }]}>
                  {weather.temperatureC}°C • {weather.condition}
                </Text>
                <Text style={[styles.weatherMeta, { color: colors.textMuted }]}>
                  Humidity {weather.humidity}% • Wind {weather.windKmh} km/h
                </Text>
              </View>
            </View>
            <Badge
              label={weather.source === 'demo' ? 'DEMO' : 'LIVE'}
              color={weather.source === 'demo' ? colors.warning : colors.success}
            />
          </Card>
        ) : null}

        {/* Quick Actions Grid */}
        <SectionHeader title={t.home.quickActions} icon="lightning-bolt" />
        <View style={styles.quickGrid}>
          {quickActions.map((act) => (
            <TouchableOpacity
              key={act.label}
              onPress={act.onPress}
              activeOpacity={0.78}
              style={[
                styles.quickItem,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: `${act.color}1C` }]}>
                <MaterialCommunityIcons
                  name={act.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={24}
                  color={act.color}
                />
              </View>
              <Text
                style={[
                  styles.quickLabel,
                  { color: colors.text, fontSize: 12 * fontScale },
                ]}
                numberOfLines={2}
              >
                {act.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Active Disaster Alerts */}
        <SectionHeader
          title={`${t.home.activeAlerts} (${alerts.length})`}
          icon="alert-octagon"
          actionLabel={t.common.viewAll}
          onAction={() => navigation.navigate('Alerts')}
        />
        {alerts.slice(0, 2).map((alert) => {
          const meta = ALERT_CATEGORY_META[alert.disaster_type];
          const sevColor = getSeverityColor(alert.severity, colors);
          return (
            <TouchableOpacity
              key={alert.alert_id}
              activeOpacity={0.82}
              onPress={() => navigation.navigate('AlertDetails', { alertId: alert.alert_id })}
            >
              <Card
                style={{
                  marginBottom: SPACING.sm,
                  borderLeftWidth: 4,
                  borderLeftColor: sevColor,
                }}
              >
                <View style={styles.rowBetween}>
                  <Badge label={alert.severity} color={sevColor} />
                  <Text style={[styles.timeText, { color: colors.textMuted }]}>
                    {formatTimeAgo(alert.start_time)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.cardTitle,
                    { color: colors.text, fontSize: 15 * fontScale, marginTop: 6 },
                  ]}
                >
                  {alert.title}
                </Text>
                <Text style={[styles.cardSub, { color: colors.textSecondary }]} numberOfLines={2}>
                  {meta.label} • {alert.affected_area}
                </Text>
              </Card>
            </TouchableOpacity>
          );
        })}

        {/* Nearby Emergency Shelters */}
        <SectionHeader
          title={t.home.nearbyShelters}
          icon="home-heart"
          actionLabel={t.common.viewAll}
          onAction={() => navigation.navigate('ShelterFinder')}
        />
        {nearestShelters.map((s) => (
          <TouchableOpacity
            key={s.shelter_id}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('ShelterFinder')}
          >
            <Card style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <Text
                  style={[styles.cardTitle, { color: colors.text, flex: 1 }]}
                  numberOfLines={1}
                >
                  {s.shelter_name}
                </Text>
                <Badge
                  label={`${s.available_capacity} ${t.shelters.bedsOpen}`}
                  color={s.available_capacity > 50 ? colors.success : colors.warning}
                />
              </View>
              <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                {s.distance} {t.common.kmAway} • {s.address}
              </Text>
            </Card>
          </TouchableOpacity>
        ))}

        {/* Nearby Hospitals */}
        <SectionHeader title={t.home.nearbyHospitals} icon="hospital-box" />
        {hospitals.map((h) => (
          <Card key={h.id} style={{ marginBottom: SPACING.sm }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{h.name}</Text>
                <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                  {h.address} • {h.note}
                </Text>
              </View>
              {h.phone ? (
                <TouchableOpacity
                  onPress={() => callPhoneNumber(h.phone!)}
                  style={[styles.callPill, { backgroundColor: colors.successSoft }]}
                >
                  <MaterialCommunityIcons name="phone" size={16} color={colors.success} />
                </TouchableOpacity>
              ) : null}
            </View>
          </Card>
        ))}

        {/* Emergency Contact Numbers */}
        <SectionHeader title={t.home.emergencyContacts} icon="phone-alert" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -4 }}>
          {EMERGENCY_NUMBERS.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => callPhoneNumber(item.number)}
              style={[
                styles.emNumberCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={[styles.emIcon, { backgroundColor: `${item.color}1C` }]}>
                <MaterialCommunityIcons
                  name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={20}
                  color={item.color}
                />
              </View>
              <Text style={[styles.emNum, { color: colors.text }]}>{item.number}</Text>
              <Text style={[styles.emLabel, { color: colors.textMuted }]} numberOfLines={1}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Recent Disaster Reports */}
        <SectionHeader
          title={t.home.recentReports}
          icon="file-document-alert"
          actionLabel={t.common.viewAll}
          onAction={() => navigation.navigate('Report')}
        />
        {disasterReports.slice(0, 2).map((rep) => {
          const meta = DISASTER_CATEGORIES.find((c) => c.value === rep.disaster_type);
          return (
            <Card key={rep.report_id} style={{ marginBottom: SPACING.sm }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {meta?.label || rep.disaster_type} • {rep.report_code}
                </Text>
                <Badge
                  label={
                    rep.verification_status === 'verified'
                      ? t.common.verified
                      : rep.verification_status === 'rejected'
                      ? t.common.rejected
                      : t.common.unverified
                  }
                  color={
                    rep.verification_status === 'verified'
                      ? colors.success
                      : rep.verification_status === 'rejected'
                      ? colors.danger
                      : colors.warning
                  }
                />
              </View>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]} numberOfLines={2}>
                {rep.description}
              </Text>
              <Text style={[styles.timeText, { color: colors.textMuted, marginTop: 4 }]}>
                {rep.address} • {formatTimeAgo(rep.created_at)}
              </Text>
            </Card>
          );
        })}

        {/* Safety Notifications */}
        <SectionHeader
          title={t.home.safetyNotifications}
          icon="bell-ring"
          actionLabel={t.common.viewAll}
          onAction={() => navigation.navigate('Notifications')}
        />
        {notifications.slice(0, 2).map((n) => (
          <Card key={n.id} style={{ marginBottom: SPACING.sm }}>
            <View style={styles.rowBetween}>
              <Text style={[styles.cardTitle, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                {n.title}
              </Text>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>
                {formatTimeAgo(n.created_at)}
              </Text>
            </View>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]} numberOfLines={2}>
              {n.body}
            </Text>
          </Card>
        ))}

        <View style={{ height: 96 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  greeting: { fontWeight: '600' },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, paddingRight: 12 },
  locText: { fontWeight: '700', flexShrink: 1 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notifDotText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    marginBottom: SPACING.md,
  },
  roleBannerLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  roleBannerTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  sosHero: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
  },
  sosHeroLeft: { flex: 1, paddingRight: SPACING.md },
  sosHeroTag: { color: 'rgba(255,255,255,0.85)', fontWeight: '800', letterSpacing: 0.8 },
  sosHeroTitle: { color: '#FFFFFF', fontWeight: '900', marginTop: 2 },
  sosHeroSub: { color: 'rgba(255,255,255,0.9)', marginTop: 4, lineHeight: 18 },
  sosPulseOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosPulseInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosPulseText: { color: '#E53935', fontWeight: '900', fontSize: 18, letterSpacing: 1 },
  weatherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  weatherLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  weatherTemp: { fontWeight: '700', fontSize: 15 },
  weatherMeta: { fontSize: 12, marginTop: 2 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickItem: {
    width: '31%',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  quickIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickLabel: { fontWeight: '700', textAlign: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontWeight: '700', fontSize: 14 },
  cardSub: { fontSize: 13, marginTop: 3, lineHeight: 18 },
  timeText: { fontSize: 11, fontWeight: '600' },
  callPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emNumberCard: {
    width: 116,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  emIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emNum: { fontSize: 18, fontWeight: '900' },
  emLabel: { fontSize: 11, marginTop: 2, fontWeight: '600' },
});
