import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDuration, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';

type FilterTab = 'all' | 'sos' | 'completed';

export const JourneyHistoryScreen: React.FC = () => {
  const { journeys, alerts, setActiveAlertId, navigate, formatDistKm, colors } = useMaptrix();
  const [filter, setFilter] = useState<FilterTab>('all');
  const insets = useSafeAreaInsets();

  const filtered = journeys.filter((j) => (filter === 'all' ? true : j.status === filter));

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surfaceContainerLow,
            borderBottomColor: colors.outlineVariant,
            paddingTop: Math.max(14, insets.top + 8),
          },
        ]}
      >
        <View>
          <Text style={[styles.title, { color: colors.onSurface }]}>Journey History</Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            GNSS-denied logs & emergency dispatches
          </Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: colors.surfaceContainerHigh }]}>
          <Text style={[styles.countText, { color: colors.primary, fontFamily: MONO_FONT }]}>
            {journeys.length} Trips
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter Tabs */}
        <View
          style={[
            styles.tabsBar,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          {(['all', 'sos', 'completed'] as const).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setFilter(tab)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor:
                    filter === tab ? colors.surfaceContainerHigh : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: filter === tab ? colors.primary : colors.onSurfaceVariant },
                ]}
              >
                {tab === 'all' ? 'All Trips' : tab === 'sos' ? 'SOS Sent' : 'Completed'}
              </Text>
            </Pressable>
          ))}
        </View>

        {filtered.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
              No journeys match the selected filter.
            </Text>
          </View>
        ) : (
          filtered.map((trip) => {
            const isSos = trip.status === 'sos';
            return (
              <View
                key={trip.id}
                style={[
                  styles.tripCard,
                  {
                    backgroundColor: colors.surfaceContainer,
                    borderColor: isSos ? colors.error : colors.outlineVariant,
                  },
                ]}
              >
                <View style={styles.tripHead}>
                  <View style={styles.tripHeadLeft}>
                    <Text style={[styles.corridor, { color: colors.onSurface }]}>
                      {trip.corridor}
                    </Text>
                    <Text
                      style={[
                        styles.dateMeta,
                        { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
                      ]}
                    >
                      {trip.dateLabel} • {trip.durationMin} min
                    </Text>
                  </View>

                  {isSos ? (
                    <View style={[styles.statusChip, { backgroundColor: colors.errorContainer }]}>
                      <MaterialIcon name="sos" size={14} color={colors.onErrorContainer} />
                      <Text style={[styles.statusChipText, { color: colors.onErrorContainer }]}>
                        SOS Sent
                      </Text>
                    </View>
                  ) : (
                    <View style={[styles.statusChip, { backgroundColor: colors.gpsContainer }]}>
                      <Text style={[styles.statusChipText, { color: colors.onGpsContainer }]}>
                        Completed
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.statsGrid}>
                  <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
                    <Text style={[styles.statVal, { color: colors.onSurface }]}>
                      {formatDistKm(trip.distanceKm)}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>
                      Distance
                    </Text>
                  </View>
                  <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
                    <Text
                      style={[
                        styles.statVal,
                        { color: trip.outageSeconds > 0 ? colors.deadReckoning : colors.gps },
                      ]}
                    >
                      {formatDuration(trip.outageSeconds)}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>
                      Outage
                    </Text>
                  </View>
                  <View style={[styles.statBox, { backgroundColor: colors.surfaceContainerLow }]}>
                    <Text
                      style={[
                        styles.statVal,
                        { color: trip.drDistanceKm > 0 ? colors.deadReckoning : colors.gps },
                      ]}
                    >
                      {formatDistKm(trip.drDistanceKm)}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>
                      DR Dist.
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.tripFoot,
                    {
                      borderTopColor: colors.outlineVariant,
                      justifyContent: isSos ? 'space-between' : 'flex-end',
                    },
                  ]}
                >
                  {isSos ? (
                    <Text style={[styles.sosRecipient, { color: colors.error }]}>
                      Emergency SMS to {trip.sosRecipient ?? 'Priya Mehta'}
                    </Text>
                  ) : null}
                  <Pressable
                    onPress={() => {
                      if (isSos) {
                        const match = alerts.find((a) => a.id === trip.alertId) ?? alerts[0];
                        if (match) setActiveAlertId(match.id);
                        navigate('emergency-map', { direction: 'forward' });
                      } else {
                        navigate('live-navigation', { direction: 'forward' });
                      }
                    }}
                    style={[styles.viewBtn, { backgroundColor: colors.surfaceContainerHigh }]}
                  >
                    <Text style={[styles.viewBtnText, { color: colors.primary }]}>
                      View Journey
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomNav variant="driver" active="history" />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  countText: {
    fontSize: 11,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  tabsBar: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  tripCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  tripHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  tripHeadLeft: {
    flex: 1,
    gap: 2,
  },
  corridor: {
    fontSize: 17,
    fontWeight: '700',
  },
  dateMeta: {
    fontSize: 11,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 15,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
  },
  tripFoot: {
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sosRecipient: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  viewBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
