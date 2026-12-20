import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Card, Chip, DemoBanner, InputField } from '../components/UI';
import { EMERGENCY_CATEGORIES, EMERGENCY_NUMBERS } from '../constants';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { RADIUS, SPACING } from '../theme';
import { EmergencyCategory, SeverityLevel } from '../types';
import { callPhoneNumber, formatCoords } from '../utils/format';

export function SosScreen() {
  const params = useLocalSearchParams<{ preselectedCategory?: string }>();
  const router = useRouter();
  const preselectedCategory = Array.isArray(params.preselectedCategory)
    ? params.preselectedCategory[0]
    : params.preselectedCategory;
  const { user, colors, t, isDemoMode, fontScale } = useApp();
  const { userCoords, userAddress, locationPermissionGranted, refreshLocation, submitSosRequest } =
    useData();

  const [category, setCategory] = useState<EmergencyCategory>(
    (preselectedCategory as EmergencyCategory) || 'medical'
  );
  const [severity, setSeverity] = useState<SeverityLevel>('critical');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState(userAddress);
  const [locLoading, setLocLoading] = useState(false);
  const [locWarning, setLocWarning] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLocLoading(true);
      const res = await refreshLocation();
      if (!active) return;
      setAddress(res.address);
      setLocWarning(res.error || '');
      setLocLoading(false);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDispatch = () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in before submitting an SOS request.');
      return;
    }

    Alert.alert(t.sos.confirmTitle, t.sos.confirmBody, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.common.confirm,
        style: 'destructive',
        onPress: async () => {
          setSubmitting(true);
          try {
            const req = await submitSosRequest({
              user,
              emergency_type: category,
              latitude: userCoords.latitude,
              longitude: userCoords.longitude,
              address: address.trim() || userAddress,
              description: description.trim() || 'Immediate emergency assistance requested.',
              severity,
            });
            router.replace({ pathname: '/sos-confirmation', params: { requestId: req.request_id } });
          } catch (err) {
            Alert.alert(
              'SOS Delivery Failed',
              err instanceof Error
                ? `${err.message}\n\nPlease call 112 / 108 directly!`
                : 'Unable to send SOS request. Please call 112 directly!'
            );
          } finally {
            setSubmitting(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.warningBox, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
          <MaterialCommunityIcons name="phone-alert" size={22} color={colors.primary} />
          <Text style={[styles.warningText, { color: colors.primaryDark, fontSize: 13 * fontScale }]}>
            {t.sos.emergencyWarning}
          </Text>
        </View>

        <DemoBanner />

        {/* Direct Call Buttons */}
        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.label, { color: colors.text }]}>{t.sos.callHelpline}</Text>
          <View style={styles.callRow}>
            {EMERGENCY_NUMBERS.slice(0, 3).map((em) => (
              <TouchableOpacity
                key={em.id}
                onPress={() => callPhoneNumber(em.number)}
                style={[styles.callBtn, { backgroundColor: em.color }]}
              >
                <MaterialCommunityIcons name="phone" size={16} color="#FFFFFF" />
                <Text style={styles.callBtnText}>{em.number}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* GPS Location */}
        <Card style={{ marginBottom: SPACING.md }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.label, { color: colors.text }]}>{t.sos.yourLocation}</Text>
            <TouchableOpacity
              onPress={async () => {
                setLocLoading(true);
                const r = await refreshLocation();
                setAddress(r.address);
                setLocWarning(r.error || '');
                setLocLoading(false);
              }}
            >
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>
                {locLoading ? 'Locating…' : 'Refresh GPS'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.coordRow}>
            <MaterialCommunityIcons
              name={locationPermissionGranted ? 'crosshairs-gps' : 'map-marker-question'}
              size={18}
              color={locationPermissionGranted ? colors.success : colors.warning}
            />
            <Text style={[styles.coords, { color: colors.textSecondary }]}>
              {formatCoords(userCoords.latitude, userCoords.longitude)}
            </Text>
          </View>
          {locWarning ? (
            <Text style={{ color: colors.warning, fontSize: 12, marginTop: 4 }}>{locWarning}</Text>
          ) : null}
          <View style={{ marginTop: SPACING.sm }}>
            <InputField
              placeholder="Enter landmark or street address"
              value={address}
              onChangeText={setAddress}
              icon="map-marker"
            />
          </View>
        </Card>

        {/* Emergency Category Selector */}
        <Card style={{ marginBottom: SPACING.md }}>
          <Text style={[styles.label, { color: colors.text, marginBottom: SPACING.sm }]}>
            {t.sos.selectCategory}
          </Text>
          <View style={styles.catGrid}>
            {EMERGENCY_CATEGORIES.map((c) => {
              const selected = category === c.value;
              return (
                <TouchableOpacity
                  key={c.value}
                  activeOpacity={0.8}
                  onPress={() => setCategory(c.value)}
                  style={[
                    styles.catCard,
                    {
                      backgroundColor: selected ? c.color : colors.surfaceAlt,
                      borderColor: selected ? c.color : colors.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={c.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                    size={24}
                    color={selected ? '#FFFFFF' : c.color}
                  />
                  <Text
                    style={[
                      styles.catText,
                      { color: selected ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {c.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Severity & Description */}
        <Card style={{ marginBottom: SPACING.lg }}>
          <Text style={[styles.label, { color: colors.text, marginBottom: 8 }]}>Severity</Text>
          <View style={styles.chipRow}>
            {(['medium', 'high', 'critical'] as SeverityLevel[]).map((sev) => (
              <Chip
                key={sev}
                label={sev.toUpperCase()}
                selected={severity === sev}
                color={sev === 'critical' ? colors.danger : sev === 'high' ? '#F4511E' : colors.warning}
                onPress={() => setSeverity(sev)}
              />
            ))}
          </View>

          <InputField
            label={t.sos.descriptionLabel}
            placeholder={t.sos.descriptionPlaceholder}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          {isDemoMode ? (
            <Text style={{ color: colors.warning, fontSize: 12, fontWeight: '600', marginBottom: 10 }}>
              Note: Supabase backend is not connected. Submitting saves locally in Demo Mode and will NOT notify real authorities.
            </Text>
          ) : null}

          <AppButton
            title={t.sos.sendSos}
            icon="alert-decagram"
            loading={submitting}
            onPress={handleDispatch}
            style={{ minHeight: 56 }}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  warningText: { flex: 1, fontWeight: '700', lineHeight: 18 },
  label: { fontSize: 15, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  callRow: { flexDirection: 'row', gap: 10, marginTop: SPACING.sm },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  callBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },
  coordRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  coords: { fontSize: 13, fontWeight: '600' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catCard: {
    width: '48%',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 6,
  },
  catText: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: SPACING.md },
});
