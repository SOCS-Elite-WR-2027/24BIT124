import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Card, DemoBanner, InputField } from '../components/UI';
import { useApp } from '../context/AppContext';
import { SPACING } from '../theme';
import { UserRole } from '../types';

export function OtpVerificationScreen() {
  const params = useLocalSearchParams<{ phone?: string; fullName?: string; role?: string }>();
  const router = useRouter();
  const phone = Array.isArray(params.phone) ? params.phone[0] : params.phone || '';
  const fullName = Array.isArray(params.fullName) ? params.fullName[0] : params.fullName;
  const role = (Array.isArray(params.role) ? params.role[0] : params.role) as
    | UserRole
    | undefined;
  const { colors, verifyOtpAndSignIn, isDemoMode, fontScale } = useApp();
  const [code, setCode] = useState('');
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handleVerify = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await verifyOtpAndSignIn({ phone, code: code.trim(), fullName, role });
      if (!res.ok) {
        setError(res.error || 'OTP verification failed.');
      } else {
        router.replace('/home');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.body}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <MaterialCommunityIcons name="shield-key" size={40} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text, fontSize: 24 * fontScale }]}>
          OTP Verification
        </Text>
        <Text style={[styles.sub, { color: colors.textSecondary, fontSize: 14 * fontScale }]}>
          Enter the 6-digit code sent to {phone}
        </Text>

        <DemoBanner />

        <Card style={{ width: '100%' }}>
          {isDemoMode ? (
            <Text style={[styles.hint, { color: colors.info }]}>
              Demo Mode: Enter any 6 digits (e.g., 123456) to simulate SMS verification. Real SMS OTP
              requires Supabase Auth + Twilio/SMS provider setup.
            </Text>
          ) : null}
          <InputField
            label="6-Digit Verification Code"
            placeholder="123456"
            keyboardType="number-pad"
            maxLength={6}
            icon="numeric"
            value={code}
            onChangeText={setCode}
          />
          {error ? (
            <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
          ) : null}
          <AppButton
            title="Verify & Continue"
            icon="check-circle"
            loading={loading}
            onPress={handleVerify}
          />
          <View style={styles.resendRow}>
            {timer > 0 ? (
              <Text style={{ color: colors.textMuted }}>Resend code in {timer}s</Text>
            ) : (
              <TouchableOpacity onPress={() => setTimer(30)}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </View>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1, padding: SPACING.lg, alignItems: 'center', justifyContent: 'center' },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  title: { fontWeight: '800', marginBottom: 4 },
  sub: { textAlign: 'center', marginBottom: SPACING.lg },
  hint: { fontSize: 12, marginBottom: SPACING.md, lineHeight: 17, fontWeight: '600' },
  error: { fontSize: 13, fontWeight: '600', marginBottom: SPACING.sm },
  resendRow: { alignItems: 'center', marginTop: SPACING.lg },
});
