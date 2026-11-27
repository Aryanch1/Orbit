import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabBar } from '@/components/tabbar';
import { EmptyState, PersonAvatar, SpringPress } from '@/components/ui';
import { timeAgo } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';

const KIND_GLYPH: Record<string, string> = {
  like: '♥',
  follow: '＋',
  comment: '💬',
};

/** Notifications — likes, follows and comments, newest first. */
export default function NotificationsScreen() {
  const { notifications, personById } = useApp();
  const router = useRouter();
  const r = useResponsive();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <Text style={styles.kicker}>ORBIT</Text>
          <Text style={[type.display, styles.title, { fontSize: r.display.fontSize }]}>Alerts</Text>
          <Text style={styles.sub}>Likes, follows and comments on your moments.</Text>

          {notifications.length === 0 ? (
            <EmptyState
              glyph="🔔"
              title="All quiet in orbit"
              body="When someone likes your photo, follows you, or leaves a comment, it will show up here."
              actionLabel="Back to Feed"
              onAction={() => router.replace('/')}
            />
          ) : (
            <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
              {notifications.map((note) => {
                const actor = personById(note.actorId);
                if (!actor) return null;
                return (
                  <SpringPress
                    key={note.id}
                    onPress={() => {
                      if (note.postId) router.push(`/post/${note.postId}`);
                      else router.push(`/profile/${actor.id}`);
                    }}
                    haptic
                  >
                    <View style={styles.row}>
                      <PersonAvatar person={actor} size={48} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowText}>
                          <Text style={styles.rowName}>{actor.name} </Text>
                          {note.text}
                        </Text>
                        <Text style={styles.rowMeta}>{timeAgo(note.createdAt)}</Text>
                      </View>
                      <Text style={styles.kindGlyph}>{KIND_GLYPH[note.kind] ?? '○'}</Text>
                    </View>
                  </SpringPress>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
      <TabBar active="notifications" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  kicker: { ...type.label, color: palette.violetDeep },
  title: { color: palette.ink, marginTop: 2 },
  sub: { ...type.body, color: palette.body, marginTop: 4 },
  row: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.line,
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  rowText: { ...type.body, color: palette.body },
  rowName: { ...type.bodyStrong, color: palette.ink },
  rowMeta: { ...type.body, color: palette.muted, fontSize: 13, marginTop: 2 },
  kindGlyph: { color: palette.violet, fontSize: 22, fontWeight: '800' },
});
