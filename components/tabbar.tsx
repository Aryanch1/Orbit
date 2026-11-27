import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { palette, radii, shadows, spacing } from '../lib/theme';
import { SpringPress } from './ui';

export type TabId = 'feed' | 'discover' | 'notifications' | 'profile';

const TABS: { id: TabId; label: string; glyph: string; route: string }[] = [
  { id: 'feed', label: 'Feed', glyph: '⌂', route: '/' },
  { id: 'discover', label: 'Discover', glyph: '◎', route: '/discover' },
  { id: 'notifications', label: 'Alerts', glyph: '○', route: '/notifications' },
  { id: 'profile', label: 'Profile', glyph: '◉', route: '/profile/me' },
];

/**
 * Orbit's bottom tab bar: Feed, Discover, a raised violet gradient
 * "+" Create button in the center, Alerts, Profile. Frosted glass
 * pill, floating above the content.
 */
export function TabBar({ active }: { active: TabId }) {
  const router = useRouter();
  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <TabButton tab={TABS[0]} active={active} onPress={() => router.replace('/')} />
        <TabButton tab={TABS[1]} active={active} onPress={() => router.replace('/discover')} />
        <SpringPress
          onPress={() => router.push('/create')}
          haptic
          style={styles.createWrap}
        >
          <LinearGradient
            colors={[palette.violet, palette.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.createButton, shadows.violetGlow]}
          >
            <Text style={styles.createGlyph}>＋</Text>
          </LinearGradient>
        </SpringPress>
        <TabButton tab={TABS[2]} active={active} onPress={() => router.replace('/notifications')} />
        <TabButton tab={TABS[3]} active={active} onPress={() => router.replace('/profile/me')} />
      </View>
    </View>
  );
}

function TabButton({
  tab,
  active,
  onPress,
}: {
  tab: (typeof TABS)[number];
  active: TabId;
  onPress: () => void;
}) {
  const selected = tab.id === active;
  return (
    <SpringPress onPress={onPress} style={styles.tab}>
      <View style={styles.tabInner}>
        <Text style={[styles.tabGlyph, selected && styles.tabGlyphActive]}>{tab.glyph}</Text>
        <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{tab.label}</Text>
      </View>
    </SpringPress>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  bar: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderColor: palette.line,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    maxWidth: 480,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    width: '100%',
    ...shadows.card,
  },
  tab: { flex: 1 },
  tabInner: { alignItems: 'center', gap: 2, paddingVertical: 2 },
  tabGlyph: { color: palette.muted, fontSize: 22, fontWeight: '700' },
  tabGlyphActive: { color: palette.violet },
  tabLabel: { color: palette.muted, fontSize: 11, fontWeight: '700' },
  tabLabelActive: { color: palette.violet },
  createWrap: { marginHorizontal: spacing.sm, marginTop: -28 },
  createButton: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  createGlyph: { color: '#FFFFFF', fontSize: 30, fontWeight: '800' },
});
