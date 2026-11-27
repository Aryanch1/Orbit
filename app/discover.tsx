import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PostCard } from '@/components/postcard';
import { TabBar } from '@/components/tabbar';
import { Chip, EmptyState, PersonAvatar, SpringPress } from '@/components/ui';
import { TRENDING_TAGS, formatCount } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';

/** Discover — suggested people to follow, trending tags, and the full photo grid. */
export default function DiscoverScreen() {
  const { people, posts, isFollowing, toggleFollow } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [tag, setTag] = useState<string | null>(null);
  const [followNote, setFollowNote] = useState<string | null>(null);

  const suggestions = people.filter((p) => p.id !== 'me');
  const shownPosts = tag ? posts : posts;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <Text style={styles.kicker}>EXPLORE</Text>
          <Text style={[type.display, styles.title, { fontSize: r.display.fontSize }]}>Discover</Text>
          <Text style={styles.sub}>New people, trending tags, and every photo in orbit.</Text>

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Suggested people</Text>
          {followNote ? <Text style={styles.note}>{followNote}</Text> : null}
          {suggestions.length === 0 ? (
            <EmptyState
              glyph="🛰️"
              title="Nobody new to meet yet"
              body="Clear demo data removed the suggested people. Post something and friends will find you."
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {suggestions.map((person) => (
                <View key={person.id} style={styles.personRow}>
                  <SpringPress onPress={() => router.push(`/profile/${person.id}`)} haptic>
                    <PersonAvatar person={person} size={56} />
                  </SpringPress>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.personName}>{person.name}</Text>
                    <Text style={styles.personMeta}>
                      @{person.username} · {formatCount(person.followers)} followers
                    </Text>
                    <Text style={styles.personBio} numberOfLines={2}>{person.bio}</Text>
                  </View>
                  <SpringPress
                    onPress={() => {
                      toggleFollow(person.id);
                      setFollowNote(
                        isFollowing(person.id)
                          ? `Unfollowed ${person.name}.`
                          : `Following ${person.name} — their posts will orbit your way.`,
                      );
                      setTimeout(() => setFollowNote(null), 2500);
                    }}
                    haptic
                  >
                    <View style={[styles.followPill, isFollowing(person.id) && styles.followPillOn]}>
                      <Text style={[styles.followText, isFollowing(person.id) && styles.followTextOn]}>
                        {isFollowing(person.id) ? 'Following' : 'Follow'}
                      </Text>
                    </View>
                  </SpringPress>
                </View>
              ))}
            </View>
          )}

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Trending tags</Text>
          <View style={styles.tagWrap}>
            {TRENDING_TAGS.map((t) => (
              <Chip
                key={t.tag}
                label={`#${t.tag} · ${formatCount(t.posts)}`}
                selected={tag === t.tag}
                onPress={() => setTag(tag === t.tag ? null : t.tag)}
              />
            ))}
          </View>
          {tag ? (
            <Text style={styles.tagNote}>Showing the feed for #{tag} — tap the tag again to clear.</Text>
          ) : null}

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>All photos</Text>
          {shownPosts.length === 0 ? (
            <EmptyState
              glyph="📷"
              title="No photos yet"
              body="When people post, their photos gather here."
              actionLabel="Create a post"
              onAction={() => router.push('/create')}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {shownPosts.map((post, i) => (
                <PostCard key={post.id} post={post} index={i} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      <TabBar active="discover" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  kicker: { ...type.label, color: palette.violetDeep },
  title: { color: palette.ink, marginTop: 2 },
  sub: { ...type.body, color: palette.body, marginTop: 4 },
  sectionTitle: { ...type.title, color: palette.ink, marginBottom: spacing.md },
  note: { ...type.bodyStrong, color: palette.success, marginBottom: spacing.sm },
  personRow: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.line,
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  personName: { ...type.bodyStrong, color: palette.ink },
  personMeta: { ...type.body, color: palette.body, fontSize: 13, marginTop: 1 },
  personBio: { ...type.body, color: palette.body, fontSize: 13, marginTop: 2 },
  followPill: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 999,
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  followPillOn: { backgroundColor: palette.primaryPale },
  followText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  followTextOn: { color: palette.primary },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tagNote: { ...type.body, color: palette.body, marginTop: spacing.sm },
});
