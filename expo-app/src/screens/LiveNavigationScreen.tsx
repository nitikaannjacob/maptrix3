
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  Region,
} from 'react-native-maps';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatCompass, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';
import type { LatLng } from '../types/maptrix';

const DEFAULT_REGION: Region = {
  latitude: 9.98,
  longitude: 76.27,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const isValidLocation = (position: LatLng): boolean => {
  return (
    Number.isFinite(position.lat) &&
    Number.isFinite(position.lng) &&
    position.lat >= -90 &&
    position.lat <= 90 &&
    position.lng >= -180 &&
    position.lng <= 180 &&
    !(position.lat === 0 && position.lng === 0)
  );
};

export const LiveNavigationScreen: React.FC = () => {
  const {
    telemetry,
    settings,
    preferences,
    colors,
    navigate,
    simulateTunnelLoss,
    showToast,
    formatSpeed,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const [locationName, setLocationName] = useState(
    'Finding your address...'
  );

  const lastGeocodedPosition = useRef<{
    lat: number;
    lng: number;
  } | null>(null);

  const position = isValidLocation(telemetry.currentPos)
    ? telemetry.currentPos
    : isValidLocation(telemetry.lastKnownGps)
      ? telemetry.lastKnownGps
      : null;

  const hasLocation = position !== null;

  const latitude = position?.lat ?? 0;
  const longitude = position?.lng ?? 0;

  const speed = formatSpeed(telemetry.speedKmh);

  const travelledLabel =
    preferences.units === 'imperial'
      ? (telemetry.distanceTravelledKm * 0.621371).toFixed(1)
      : telemetry.distanceTravelledKm.toFixed(1);

  const distUnitLabel =
    preferences.units === 'imperial'
      ? 'mi travelled'
      : 'km travelled';

  const currentRegion: Region = {
    latitude: hasLocation ? latitude : DEFAULT_REGION.latitude,
    longitude: hasLocation ? longitude : DEFAULT_REGION.longitude,
    latitudeDelta: 0.008,
    longitudeDelta: 0.008,
  };

  // Keep the map centered on the current GPS location.
  useEffect(() => {
    if (!mapReady || !hasLocation) return;

    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      },
      700
    );
  }, [mapReady, hasLocation, latitude, longitude]);

  // Convert GPS coordinates into a human-readable address.
  useEffect(() => {
    let isMounted = true;

    const getLocationName = async () => {
      if (!hasLocation) {
        setLocationName('Waiting for GPS location');
        return;
      }

      // Avoid repeated address lookups for tiny GPS fluctuations.
      const previous = lastGeocodedPosition.current;

      if (
        previous &&
        Math.abs(previous.lat - latitude) < 0.00025 &&
        Math.abs(previous.lng - longitude) < 0.00025
      ) {
        return;
      }

      lastGeocodedPosition.current = {
        lat: latitude,
        lng: longitude,
      };

      try {
        setLocationName('Finding your address...');

        const results = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (!isMounted) return;

        if (results.length > 0) {
          const place = results[0];

          const addressParts = [
            place.name,
            place.street,
            place.district,
            place.subregion,
            place.city,
            place.region,
          ].filter(
            (value, index, array) =>
              Boolean(value) &&
              array.indexOf(value) === index
          );

          setLocationName(
            addressParts.length > 0
              ? addressParts.join(', ')
              : 'Address unavailable'
          );
        } else {
          setLocationName('Address unavailable');
        }
      } catch (error) {
        console.log('Reverse geocoding error:', error);

        if (isMounted) {
          setLocationName('Unable to find address');
        }
      }
    };

    getLocationName();

    return () => {
      isMounted = false;
    };
  }, [hasLocation, latitude, longitude]);

  const handleRecenter = () => {
    if (!hasLocation) {
      showToast('Waiting for your GPS location');
      return;
    }

    mapRef.current?.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      },
      500
    );

    showToast('Map centered on your GPS location');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <View style={styles.mapCanvas}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFill}
          initialRegion={currentRegion}
          onMapReady={() => setMapReady(true)}
          mapType="standard"
          showsCompass
          showsScale
          showsTraffic={false}
          showsBuildings
          showsIndoors
          toolbarEnabled={false}
          loadingEnabled
        >
          {hasLocation && (
            <Marker
              coordinate={{
                latitude,
                longitude,
              }}
              title={locationName}
              description={`GPS: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`}
              rotation={telemetry.headingDeg}
              flat
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View
                style={[
                  styles.locationMarker,
                  { backgroundColor: colors.primary },
                ]}
              >
                <View
                  style={[
                    styles.markerInner,
                    { borderColor: colors.surface },
                  ]}
                />
              </View>
            </Marker>
          )}
        </MapView>

        {/* Top navigation overlay */}
        <View
          style={[
            styles.topOverlay,
            { paddingTop: Math.max(14, insets.top + 8) },
          ]}
        >
          <View style={styles.topRow}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    telemetry.mode === 'gps'
                      ? colors.gpsContainer
                      : colors.fusionContainer,
                  borderColor:
                    telemetry.mode === 'gps'
                      ? colors.gps
                      : colors.fusion,
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      telemetry.mode === 'gps'
                        ? colors.gps
                        : colors.fusion,
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      telemetry.mode === 'gps'
                        ? colors.onGpsContainer
                        : colors.onFusionContainer,
                  },
                ]}
              >
                {telemetry.mode === 'gps'
                  ? 'LIVE GPS MODE'
                  : telemetry.mode === 'fusion'
                    ? 'SENSOR FUSION MODE'
                    : 'DEAD RECKONING MODE'}
              </Text>
            </View>

            <Pressable
              onPress={simulateTunnelLoss}
              style={[
                styles.simButton,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcon
                name="circle"
                size={12}
                color={colors.deadReckoning}
              />

              <Text
                style={[
                  styles.simText,
                  { color: colors.deadReckoning },
                ]}
              >
                Simulate Tunnel
              </Text>
            </Pressable>
          </View>

          {/* Human-readable GPS location */}
          <View
            style={[
              styles.directionCard,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View
              style={[
                styles.dirIconBox,
                { backgroundColor: colors.primaryContainer },
              ]}
            >
              <MaterialIcon
                name="my_location"
                size={24}
                color={colors.onPrimaryContainer}
              />
            </View>

            <View style={styles.dirTextWrap}>
              <Text
                style={[
                  styles.dirTitle,
                  { color: colors.onSurface },
                ]}
              >
                {hasLocation
                  ? 'Your Current Location'
                  : 'Waiting for GPS Fix'}
              </Text>

              <Text
                style={[
                  styles.dirSub,
                  {
                    color: colors.primary,
                    fontFamily: MONO_FONT,
                  },
                ]}
              >
                {hasLocation
                  ? locationName
                  : 'Enable phone location services'}
              </Text>

              {hasLocation && (
                <Text
                  style={[
                    styles.dirSub,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  Heading: {formatCompass(telemetry.headingDeg)}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Floating controls */}
        <View style={styles.rightControls}>
          <Pressable
            onPress={() =>
              navigate('sos-confirm', { direction: 'forward' })
            }
            accessibilityLabel="Trigger Emergency SOS"
            style={[
              styles.fab,
              {
                backgroundColor: colors.errorBright,
                borderColor: 'transparent',
              },
            ]}
          >
            <MaterialIcon
              name="sos"
              size={24}
              color={colors.onErrorBright}
            />
          </Pressable>

          <Pressable
            onPress={handleRecenter}
            accessibilityLabel="Recenter map"
            style={[
              styles.fab,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <MaterialIcon
              name="my_location"
              size={22}
              color={colors.primary}
            />
          </Pressable>
        </View>

        {/* Bottom telemetry */}
        <View style={styles.bottomOverlay}>
          <View
            style={[
              styles.metricsCard,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={styles.metricCell}>
              <Text
                style={[
                  styles.metricValue,
                  { color: colors.primary },
                ]}
              >
                {speed.value}
              </Text>

              <Text
                style={[
                  styles.metricLabel,
                  { color: colors.onSurfaceVariant },
                ]}
              >
                {speed.unit}
              </Text>
            </View>

            <View
              style={[
                styles.metricCell,
                styles.metricCellBorder,
                { borderColor: colors.outlineVariant },
              ]}
            >
              <Text
                style={[
                  styles.metricValue,
                  { color: colors.onSurface },
                ]}
              >
                {travelledLabel}
              </Text>

              <Text
                style={[
                  styles.metricLabel,
                  { color: colors.onSurfaceVariant },
                ]}
              >
                {distUnitLabel}
              </Text>
            </View>

            <View style={styles.metricCell}>
              <Text
                style={[
                  styles.metricValue,
                  { color: colors.gps },
                ]}
              >
                {formatUncertainty(telemetry.gpsAccuracyMeters)}
              </Text>

              <Text
                style={[
                  styles.metricLabel,
                  { color: colors.onSurfaceVariant },
                ]}
              >
                GPS accuracy
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.sensorPanel,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={styles.sensorHeader}>
              <Text
                style={[
                  styles.sensorHeading,
                  { color: colors.onSurfaceVariant },
                ]}
              >
                Active Sensor Fusion Telemetry
              </Text>

              <Pressable
                onPress={() =>
                  navigate('permissions', { direction: 'forward' })
                }
              >
                <Text
                  style={[
                    styles.diagLink,
                    { color: colors.primary },
                  ]}
                >
                  Diagnostics
                </Text>
              </Pressable>
            </View>

            <View style={styles.sensorGrid}>
              <View
                style={[
                  styles.sensorTile,
                  {
                    backgroundColor: colors.surfaceContainer,
                    borderColor: colors.gps,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sensorName,
                    { color: colors.onSurface },
                  ]}
                >
                  GPS
                </Text>

                <Text
                  style={[
                    styles.sensorVal,
                    {
                      color: colors.gps,
                      fontFamily: MONO_FONT,
                    },
                  ]}
                >
                  {hasLocation ? 'OK' : 'WAIT'}
                </Text>
              </View>

              <View
                style={[
                  styles.sensorTile,
                  {
                    backgroundColor: colors.surfaceContainer,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sensorName,
                    { color: colors.onSurface },
                  ]}
                >
                  Accel
                </Text>

                <Text
                  style={[
                    styles.sensorVal,
                    {
                      color: colors.primary,
                      fontFamily: MONO_FONT,
                    },
                  ]}
                >
                  50Hz
                </Text>
              </View>

              <View
                style={[
                  styles.sensorTile,
                  {
                    backgroundColor: colors.surfaceContainer,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sensorName,
                    { color: colors.onSurface },
                  ]}
                >
                  Gyro
                </Text>

                <Text
                  style={[
                    styles.sensorVal,
                    {
                      color: colors.primary,
                      fontFamily: MONO_FONT,
                    },
                  ]}
                >
                  50Hz
                </Text>
              </View>

              <View
                style={[
                  styles.sensorTile,
                  {
                    backgroundColor: colors.surfaceContainer,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sensorName,
                    { color: colors.onSurface },
                  ]}
                >
                  Mag
                </Text>

                <Text
                  style={[
                    styles.sensorVal,
                    {
                      color: colors.primary,
                      fontFamily: MONO_FONT,
                    },
                  ]}
                >
                  Calib
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <BottomNav variant="driver" active="navigate" />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  mapCanvas: {
    flex: 1,
    overflow: 'hidden',
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  simButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  simText: {
    fontSize: 11,
    fontWeight: '700',
  },
  directionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dirIconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dirTextWrap: {
    flex: 1,
    gap: 3,
  },
  dirTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  dirSub: {
    fontSize: 11,
  },
  rightControls: {
    position: 'absolute',
    right: 16,
    top: '42%',
    gap: 10,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    gap: 10,
  },
  metricsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
  },
  metricCellBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  sensorPanel: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  sensorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sensorHeading: {
    fontSize: 12,
    fontWeight: '600',
  },
  diagLink: {
    fontSize: 11,
    fontWeight: '700',
  },
  sensorGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  sensorTile: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
  sensorName: {
    fontSize: 11,
    fontWeight: '600',
  },
  sensorVal: {
    fontSize: 11,
  },
  locationMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  markerInner: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});
