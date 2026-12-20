import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppButton, Card, DemoBanner, InputField } from '../components/UI';
import { ROLE_COLORS, ROLE_LABELS } from '../constants';
import { useApp } from '../context/AppContext';
import { RADIUS, SPACING } from '../theme';
import { RootStackParamList, UserRole } from '../types';
import { isValidEmail, isValidPhone } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors, loginWithEmail, loginWithDemoRole, requestPasswordReset, isDemoMode, fontScale } =
    useApp();
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailLogin = async () => {
    setError('');
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginWithEmail(email, password);
      if (!res.ok) {
        setError(res.error || 'Login failed.');
      } else {
        navigation.replace('MainTabs');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneOtp = () => {
    setError('');
    if (!isValidPhone(phone)) {
      setError('Please enter a valid mobile number (10+ digits).');
      return;
    }
    navigation.navigate('OtpVerification', { phone: phone.trim() });
  };

  const handleForgotPassword = async () => {
    if (!isValidEmail(email)) {
      Alert.alert('Forgot Password', 'Enter your email address in the email field first.');
      return;
    }
    const res = await requestPasswordReset(email);
    Alert.alert('Password Reset', res.message);
  };

  const handleDemoAccess = async (role: UserRole) => {
    await loginWithDemoRole(role);
    navigation.replace('MainTabs');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons name="shield-alert" size={32} color="#FFFFFF" />
            </View>
            <Text style={[styles.title, { color: colors.text, fontSize: 28 * fontScale }]}>
              DISCARD
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted, fontSize: 14 * fontScale }]}>
              Sign in to access emergency alerts, SOS, and response tools
            </Text>
          </View>

          <DemoBanner />

          <Card>
            <View style={[styles.toggleRow, { backgroundColor: colors.surfaceAlt }]}>
              <TouchableOpacity
                onPress={() => {
                  setMode('email');
                  setError('');
                }}
                style={[
                  styles.toggleBtn,
                  mode === 'email' ? { backgroundColor: colors.surface } : null,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    { color: mode === 'email' ? colors.primary : colors.textMuted },
                  ]}
                >
                  Email Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setMode('phone');
                  setError('');
                }}
                style={[
                  styles.toggleBtn,
                  mode === 'phone' ? { backgroundColor: colors.surface } : null,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    { color: mode === 'phone' ? colors.primary : colors.textMuted },
                  ]}
                >
                  Mobile OTP
                </Text>
              </TouchableOpacity>
            </View>

            {mode === 'email' ? (
              <>
                <InputField
                  label="Email Address"
                  placeholder="name@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon="email-outline"
                  value={email}
                  onChangeText={setEmail}
                />
                <InputField
                  label="Password"
                  placeholder="Enter your password"
                  secureTextEntry
                  icon="lock-outline"
                  value={password}
                  onChangeText={setPassword}
                />
                {error ? (
                  <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
                ) : null}
                <TouchableOpacity onPress={handleForgotPassword} style={styles.forgot}>
                  <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 13 }}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
                <AppButton
                  title="Sign In"
                  icon="login"
                  loading={loading}
                  onPress={handleEmailLogin}
                />
              </>
            ) : (
              <>
                <InputField
                  label="Mobile Number"
                  placeholder="+91 98400 12345"
                  keyboardType="phone-pad"
                  icon="phone-outline"
                  value={phone}
                  onChangeText={setPhone}
                />
                {error ? (
                  <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
                ) : null}
                <AppButton
                  title="Send OTP Code"
                  icon="message-text-lock-outline"
                  onPress={handlePhoneOtp}
                />
              </>
            )}

            <View style={styles.registerRow}>
              <Text style={{ color: colors.textMuted }}>New to DISCARD? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {isDemoMode ? (
            <Card style={{ marginTop: SPACING.lg }}>
              <Text style={[styles.demoHeading, { color: colors.text }]}>
                Quick Demo Role Access
              </Text>
              <Text style={[styles.demoSub, { color: colors.textMuted }]}>
                Explore role-based dashboards without connecting Supabase:
              </Text>
              <View style={styles.roleGrid}>
                {(['citizen', 'volunteer', 'rescue_team', 'admin'] as UserRole[]).map((role) => (
                  <TouchableOpacity
                    key={role}
                    onPress={() => handleDemoAccess(role)}
                    style={[
                      styles.roleCard,
                      {
                        borderColor: `${ROLE_COLORS[role]}55`,
                        backgroundColor: `${ROLE_COLORS[role]}14`,
                      },
                    ]}
                  >
                    <Text style={[styles.roleText, { color: ROLE_COLORS[role] }]}>
                      {ROLE_LABELS[role]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  header: { alignItems: 'center', marginVertical: SPACING.xl },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: { fontWeight: '900', letterSpacing: 1.5 },
  subtitle: { textAlign: 'center', marginTop: 4, maxWidth: 280 },
  toggleRow: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  toggleText: { fontWeight: '700', fontSize: 13 },
  forgot: { alignSelf: 'flex-end', marginBottom: SPACING.md, marginTop: -4 },
  errorText: { fontSize: 13, fontWeight: '600', marginBottom: SPACING.sm },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  demoHeading: { fontWeight: '700', fontSize: 15 },
  demoSub: { fontSize: 12, marginTop: 2, marginBottom: SPACING.md },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roleCard: {
    width: '48%',
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  roleText: { fontWeight: '800', fontSize: 13 },
});
