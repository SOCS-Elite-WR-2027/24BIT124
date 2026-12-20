import React, { useState } from 'react';
import {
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
import { AppButton, Card, Chip, DemoBanner, InputField } from '../components/UI';
import { ROLE_LABELS } from '../constants';
import { useApp } from '../context/AppContext';
import { SPACING } from '../theme';
import { RootStackParamList, UserRole } from '../types';
import { isValidEmail, isValidPhone } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { colors, registerUser, isDemoMode, fontScale } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('citizen');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid mobile number (10+ digits).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerUser({
        fullName,
        email,
        phone,
        password,
        role,
        emergencyContactName: contactName,
        emergencyContactPhone: contactPhone,
      });
      if (!res.ok) {
        setError(res.error || 'Registration failed.');
      } else {
        navigation.replace('MainTabs');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: colors.text, fontSize: 24 * fontScale }]}>
            Create DISCARD Account
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
            Register as a citizen, volunteer, or responder. Emergency contacts stay private.
          </Text>

          <DemoBanner />

          <Card>
            <InputField
              label="Full Name *"
              placeholder="e.g., Priya Sundaram"
              icon="account-outline"
              value={fullName}
              onChangeText={setFullName}
            />
            <InputField
              label="Email Address *"
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              icon="email-outline"
              value={email}
              onChangeText={setEmail}
            />
            <InputField
              label="Mobile Number *"
              placeholder="+91 98400 12345"
              keyboardType="phone-pad"
              icon="phone-outline"
              value={phone}
              onChangeText={setPhone}
            />
            <InputField
              label="Password *"
              placeholder="Minimum 6 characters"
              secureTextEntry
              icon="lock-outline"
              value={password}
              onChangeText={setPassword}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Select Role {!isDemoMode ? '(Admins approve elevated roles)' : '(Demo Mode)'}
            </Text>
            <View style={styles.chipWrap}>
              {(['citizen', 'volunteer', 'rescue_team', 'admin'] as UserRole[]).map((r) => (
                <Chip
                  key={r}
                  label={ROLE_LABELS[r]}
                  selected={role === r}
                  onPress={() => setRole(r)}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              Emergency Contact (Recommended)
            </Text>
            <InputField
              label="Contact Name"
              placeholder="Family member or trusted friend"
              icon="account-heart-outline"
              value={contactName}
              onChangeText={setContactName}
            />
            <InputField
              label="Contact Phone"
              placeholder="+91 98400 54321"
              keyboardType="phone-pad"
              icon="phone-plus-outline"
              value={contactPhone}
              onChangeText={setContactPhone}
            />

            {error ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
            ) : null}

            <AppButton
              title="Create Account"
              icon="account-check"
              loading={loading}
              onPress={handleRegister}
            />

            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backLink}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>
                Already have an account? Sign In
              </Text>
            </TouchableOpacity>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xxxl },
  title: { fontWeight: '800', marginBottom: 4 },
  sub: { marginBottom: SPACING.lg, lineHeight: 19 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.lg },
  sectionLabel: { fontSize: 14, fontWeight: '700', marginBottom: SPACING.sm },
  errorText: { fontSize: 13, fontWeight: '600', marginBottom: SPACING.sm },
  backLink: { alignItems: 'center', marginTop: SPACING.lg },
});
