import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker, Region, UrlTile } from 'react-native-maps';
import { Coordinates } from '../types';

export interface UnifiedMapPin {
  id: string;
  title: string;
  subtitle: string;
  category:
    | 'disaster_verified'
    | 'disaster_unverified'
    | 'shelter'
    | 'hospital'
    | 'police'
    | 'rescue_team'
    | 'safe_zone'
    | 'blocked_road';
  color: string;
  latitude: number;
  longitude: number;
  severityRadiusMeters?: number;
  phone?: string;
  isDemo?: boolean;
  verified?: boolean;
}

export interface DisasterMapViewProps {
  pins: UnifiedMapPin[];
  userCoords: Coordinates;
  selectedPinId?: string;
  onSelectPin: (pin: UnifiedMapPin) => void;
  zoomLevel: number;
  focusCoords?: Coordinates | null;
}

export function DisasterMapView({
  pins,
  userCoords,
  onSelectPin,
  zoomLevel,
  focusCoords,
}: DisasterMapViewProps) {
  const mapRef = useRef<MapView>(null);

  const delta = Math.max(0.015, 0.28 / Math.pow(1.45, zoomLevel - 1));
  const region: Region = {
    latitude: focusCoords?.latitude ?? userCoords.latitude,
    longitude: focusCoords?.longitude ?? userCoords.longitude,
    latitudeDelta: delta,
    longitudeDelta: delta,
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        region={region}
        showsUserLocation
        showsMyLocationButton={false}
        mapType="standard"
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />

        {pins.map((pin) => (
          <React.Fragment key={pin.id}>
            {pin.severityRadiusMeters ? (
              <Circle
                center={{ latitude: pin.latitude, longitude: pin.longitude }}
                radius={pin.severityRadiusMeters}
                fillColor={`${pin.color}2E`}
                strokeColor={pin.color}
                strokeWidth={2}
              />
            ) : null}
            <Marker
              coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
              pinColor={pin.color}
              title={pin.title}
              description={pin.subtitle}
              onPress={() => onSelectPin(pin)}
            />
          </React.Fragment>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
