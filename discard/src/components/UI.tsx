import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme';

export function DemoBanner() {
  const { isDemoMode, colors, t, fontScale } = useApp();
  if (!isDemoMode) return null;
  return (
    <View
      style={[
        styles.demoBanner,
        { backgroundColor: colors.warningSoft, borderColor: colors.warning },
      ]}
      accessibilityRole="text"
    >
      <MaterialCommunityIcons name="flask-outline" size={16} color={colors.warning} />
      <Text
        style={[
          styles.demoBannerText,
          { color: colors.text, fontSize: 12 * fontScale },
        ]}
      >
        {t.common.demoBanner}
      </Text>
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useApp();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
}) {
  const { colors, fontScale } = useApp();
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        {icon ? (
          <MaterialCommunityIcons
            name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={18}
            color={colors.primary}
            style={{ marginRight: 6 }}
          />
        ) : null}
        <Text
          style={[
            styles.sectionTitle,
            { color: colors.text, fontSize: TYPOGRAPHY.md * fontScale },
          ]}
        >
          {title}
        </Text>
      </View>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text
            style={[
              styles.sectionAction,
              { color: colors.primary, fontSize: TYPOGRAPHY.sm * fontScale },
            ]}
          >
            {actionLabel}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function Badge({
  label,
  color,
  backgroundColor,
  icon,
}: {
  label: string;
  color: string;
  backgroundColor?: string;
  icon?: string;
}) {
  const { fontScale } = useApp();
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: backgroundColor || `${color}1F`, borderColor: `${color}55` },
      ]}
    >
      {icon ? (
        <MaterialCommunityIcons
          name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
          size={12}
          color={color}
          style={{ marginRight: 4 }}
        />
      ) : null}
      <Text style={[styles.badgeText, { color, fontSize: 11 * fontScale }]}>{label}</Text>
    </View>
  );
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'warning' | 'ghost';
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, fontScale } = useApp();
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
      ? colors.secondary
      : variant === 'success'
      ? colors.success
      : variant === 'warning'
      ? colors.warning
      : 'transparent';
  const fg =
    variant === 'outline' || variant === 'ghost'
      ? variant === 'outline'
        ? colors.text
        : colors.primary
      : '#FFFFFF';
  const borderColor = variant === 'outline' ? colors.border : 'transparent';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[
        styles.button,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'outline' ? 1 : 0,
          opacity: disabled || loading ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <View style={styles.buttonContent}>
          {icon ? (
            <MaterialCommunityIcons
              name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
              size={18}
              color={fg}
              style={{ marginRight: 8 }}
            />
          ) : null}
          <Text
            style={[
              styles.buttonText,
              { color: fg, fontSize: TYPOGRAPHY.base * fontScale },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function InputField({
  label,
  error,
  icon,
  style,
  ...props
}: TextInputProps & {
  label?: string;
  error?: string;
  icon?: string;
}) {
  const { colors, fontScale } = useApp();
  return (
    <View style={{ marginBottom: SPACING.md }}>
      {label ? (
        <Text
          style={[
            styles.inputLabel,
            { color: colors.textSecondary, fontSize: TYPOGRAPHY.sm * fontScale },
          ]}
        >
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
          },
          props.multiline ? { alignItems: 'flex-start', paddingVertical: 10 } : null,
        ]}
      >
        {icon ? (
          <MaterialCommunityIcons
            name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={18}
            color={colors.textMuted}
            style={{ marginRight: 8, marginTop: props.multiline ? 2 : 0 }}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, fontSize: TYPOGRAPHY.base * fontScale },
            style,
          ]}
          {...props}
        />
      </View>
      {error ? (
        <Text style={[styles.inputError, { color: colors.danger, fontSize: 12 * fontScale }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  color,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: string;
  color?: string;
}) {
  const { colors, fontScale } = useApp();
  const activeColor = color || colors.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? activeColor : colors.surface,
          borderColor: selected ? activeColor : colors.border,
        },
      ]}
    >
      {icon ? (
        <MaterialCommunityIcons
          name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
          size={14}
          color={selected ? '#FFFFFF' : colors.textSecondary}
          style={{ marginRight: 5 }}
        />
      ) : null}
      <Text
        style={[
          styles.chipText,
          {
            color: selected ? '#FFFFFF' : colors.textSecondary,
            fontSize: 13 * fontScale,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: string;
  title: string;
  subtitle?: string;
}) {
  const { colors, fontScale } = useApp();
  return (
    <View style={styles.emptyState}>
      <MaterialCommunityIcons
        name={icon as keyof typeof MaterialCommunityIcons.glyphMap}
        size={40}
        color={colors.textMuted}
      />
      <Text
        style={[
          styles.emptyTitle,
          { color: colors.textSecondary, fontSize: TYPOGRAPHY.md * fontScale },
        ]}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[
            styles.emptySubtitle,
            { color: colors.textMuted, fontSize: TYPOGRAPHY.sm * fontScale },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function FloatingSosButton({ onPress }: { onPress: () => void }) {
  const { colors } = useApp();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="Emergency SOS"
      style={[styles.fabSos, { backgroundColor: colors.primary, shadowColor: colors.primaryDark }]}
    >
      <MaterialCommunityIcons name="alert-decagram" size={20} color="#FFFFFF" />
      <Text style={styles.fabSosText}>SOS</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  demoBannerText: {
    flex: 1,
    fontWeight: '600',
    lineHeight: 16,
  },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    marginTop: SPACING.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontWeight: '700',
  },
  sectionAction: {
    fontWeight: '600',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  button: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '700',
  },
  inputLabel: {
    fontWeight: '600',
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    minHeight: 48,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  inputError: {
    marginTop: 4,
    fontWeight: '500',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  chipText: {
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyTitle: {
    fontWeight: '700',
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 4,
    textAlign: 'center',
  },
  fabSos: {
    position: 'absolute',
    right: 16,
    bottom: 76,
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 50,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  fabSosText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});
