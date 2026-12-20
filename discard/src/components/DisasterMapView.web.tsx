import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Coordinates } from '../types';
import { UnifiedMapPin } from './DisasterMapView.native';

export interface DisasterMapViewProps {
  pins: UnifiedMapPin[];
  userCoords: Coordinates;
  selectedPinId?: string;
  onSelectPin: (pin: UnifiedMapPin) => void;
  zoomLevel: number;
  focusCoords?: Coordinates | null;
}

const ICON_MAP: Record<UnifiedMapPin['category'], string> = {
  disaster_verified: 'alert-octagon',
  disaster_unverified: 'alert-circle-outline',
  shelter: 'home-heart',
  hospital: 'hospital-box',
  police: 'shield-account',
  rescue_team: 'ambulance',
  safe_zone: 'check-decagram',
  blocked_road: 'road-variant',
};

/**
 * Web-compatible interactive coordinate map preview so DISCARD runs cleanly in browsers too.
 * On Android/iOS, DisasterMapView.native.tsx renders native OpenStreetMap tiles via react-native-maps.
 */
export function DisasterMapView({
  pins,
  userCoords,
  selectedPinId,
  onSelectPin,
  zoomLevel,
  focusCoords,
}: DisasterMapViewProps) {
  const { colors, isDark } = useApp();
  const center = focusCoords || userCoords;
  const span = Math.max(0.04, 0.22 / Math.pow(1.35, zoomLevel - 1));

  const project = (lat: number, lng: number) => {
    const xPct = 50 + ((lng - center.longitude) / span) * 44;
    const yPct = 50 - ((lat - center.latitude) / span) * 44;
    return {
      left: Math.max(6, Math.min(94, xPct)),
      top: Math.max(8, Math.min(92, yPct)),
    };
  };

  return (
    <View
      style={[
        styles.canvas,
        { backgroundColor: isDark ? '#102036' : '#DCE9F2', borderColor: colors.border },
      ]}
    >
      {/* Subtle coordinate grid */}
      {[20, 40, 60, 80].map((pct) => (
        <React.Fragment key={pct}>
          <View
            style={[
              styles.gridH,
              { top: `${pct}%`, backgroundColor: isDark ? '#1C3252' : '#C5D8E6' },
            ]}
          />
          <View
            style={[
              styles.gridV,
              { left: `${pct}%`, backgroundColor: isDark ? '#1C3252' : '#C5D8E6' },
            ]}
          />
        </React.Fragment>
      ))}

      {/* Web preview notice */}
      <View style={[styles.webTag, { backgroundColor: colors.surface }]}>
        <MaterialCommunityIcons name="web" size={12} color={colors.info} />
        <Text style={[styles.webTagText, { color: colors.textSecondary }]}>
          Web Map Canvas • Native OpenStreetMap active on Android/iOS
        </Text>
      </View>

      {/* User location pulse dot */}
      {(() => {
        const u = project(userCoords.latitude, userCoords.longitude);
        return (
          <View
            style={[
              styles.userDotWrap,
              { left: `${u.left}%`, top: `${u.top}%` },
            ]}
          >
            <View style={styles.userHalo} />
            <View style={styles.userDot} />
          </View>
        );
      })()}

      {/* Pins */}
      {pins.map((pin) => {
        const p = project(pin.latitude, pin.longitude);
        const active = selectedPinId === pin.id;
        return (
          <React.Fragment key={pin.id}>
            {pin.severityRadiusMeters ? (
              <View
                style={[
                  styles.zoneCircle,
                  {
                    left: `${p.left}%`,
                    top: `${p.top}%`,
                    borderColor: pin.color,
                    backgroundColor: `${pin.color}24`,
                  },
                ]}
              />
            ) : null}
            <TouchableOpacity
              onPress={() => onSelectPin(pin)}
              activeOpacity={0.85}
              style={[
                styles.pin,
                {
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  backgroundColor: pin.color,
                  borderColor: active ? '#101B2D' : '#FFFFFF',
                  transform: [{ translateX: -16 }, { translateY: -16 }, { scale: active ? 1.2 : 1 }],
                },
              ]}
            >
              <MaterialCommunityIcons
                name={ICON_MAP[pin.category] as keyof typeof MaterialCommunityIcons.glyphMap}
                size={16}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
  },
  gridH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  gridV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  webTag: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    opacity: 0.92,
  },
  webTagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  userDotWrap: {
    position: 'absolute',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userHalo: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(30, 136, 229, 0.25)',
  },
  userDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1E88E5',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  zoneCircle: {
    position: 'absolute',
    width: 68,
    height: 68,
    marginLeft: -34,
    marginTop: -34,
    borderRadius: 34,
    borderWidth: 1.5,
  },
  pin: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
