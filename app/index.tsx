import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PostCard } from '@/components/postcard';
import { TabBar } from '@/components/tabbar';
import { EmptyState, IconButton, OrbitRefresh, PersonAvatar, SpringPress } from '@/components/ui';
import { TRENDING_TAGS, formatCount } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';

function greeting(now: Date): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

/** Feed home — stories rail on top, then the photo post feed. */
export default function FeedScreen() {
  const { feedPosts, liveStories, people, user, guest, me, isFollowing, toggleFollow } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const params = useLocalSearchParams<{ justPosted?: string }>();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);
  const [postedBanner, setPostedBanner] = useState(params.justPosted === '1');
  const [now, setNow] = useState(() => new Date());
  const pull = useSharedValue(0);

  useEffect(() => {
    if (postedBanner) {
      const t = setTimeout(() => setPostedBanner(false), 4000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [postedBanner]);

  const doRefresh = useCallback(() => {
    setRefreshing(true);
    setRefreshNote(null);
    setTimeout(() => {
      setNow(new Date());
      setRefreshing(false);
      setRefreshNote('All caught up — fresh from orbit.');
      setTimeout(() => setRefreshNote(null), 2500);
    }, 900);
  }, []);

  // Custom pull-to-refresh: an orbiting satellite drops in and its ring
  // fills/charges as the finger pulls (scrubbed by distance). Past the
  // threshold, release plays its orbit loop while the feed re-checks.
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      if (e.contentOffset.y < 0) pull.value = Math.min(1, -e.contentOffset.y / 90);
    },
    onEndDrag: (e) => {
      if (e.contentOffset.y < -90) {
        pull.value = 1;
      } else {
        pull.value = withSpring(0);
      }
    },
  });
  const pullStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.4 + pull.value * 0.6 }, { translateY: (1 - pull.value) * -20 }],
    opacity: pull.value,
  }));

  const suggestions = useMemo(
    () => people.filter((p) => p.id !== 'me' && !isFollowing(p.id)).slice(0, 4),
    [people, isFollowing],
  );

  const storiesRail = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rail}>
      <SpringPress onPress={() => router.push('/create')} haptic style={{ marginRight: spacing.md }}>
        <View style={styles.storyTile}>
          <View style={styles.yourStory}>
            <PersonAvatar person={me} size={64} />
            <View style={styles.yourStoryPlus}>
              <Text style={styles.yourStoryPlusText}>＋</Text>
            </View>
          </View>
          <Text style={styles.storyName} numberOfLines={1}>Your story</Text>
        </View>
      </SpringPress>
      {liveStories.map((story) => {
        const author = people.find((p) => p.id === story.authorId) ?? me;
        return (
          <SpringPress
            key={story.id}
            onPress={() => router.push(`/story/${story.id}`)}
            haptic
            style={{ marginRight: spacing.md }}
          >
            <View style={styles.storyTile}>
              <PersonAvatar person={author} size={64} ring />
              <Text style={styles.storyName} numberOfLines={1}>
                {author.name.split(' ')[0]}
              </Text>
            </View>
          </SpringPress>
        );
      })}
    </ScrollView>
  );

  const feed = (
    <View>
      {feedPosts.length === 0 ? (
        <EmptyState
          glyph="🛰️"
          title="No posts in orbit yet"
          body="Be the first to share a moment — post a photo and it will appear right here."
          actionLabel="Create your first post"
          onAction={() => router.push('/create')}
        />
      ) : (
        feedPosts.map((post, i) => <PostCard key={post.id} post={post} index={i} />)
      )}
    </View>
  );

  const sidePane = (
    <View style={{ gap: spacing.lg }}>
      <View>
        <Text style={styles.sideTitle}>Suggested for you</Text>
        {suggestions.length === 0 ? (
          <Text style={styles.mutedText}>You follow everyone in orbit.</Text>
        ) : (
          <View style={{ gap: spacing.sm }}>
            {suggestions.map((person) => (
              <View key={person.id} style={styles.suggestRow}>
                <SpringPress onPress={() => router.push(`/profile/${person.id}`)} haptic>
                  <PersonAvatar person={person} size={44} />
                </SpringPress>
                <View style={{ flex: 1 }}>
                  <Text style={styles.suggestName}>{person.name}</Text>
                  <Text style={styles.suggestMeta}>
                    @{person.username} · {formatCount(person.followers)} followers
                  </Text>
                </View>
                <SpringPress
                  onPress={() => toggleFollow(person.id)}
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
      </View>
      <View>
        <Text style={styles.sideTitle}>Trending tags</Text>
        <View style={styles.tagWrap}>
          {TRENDING_TAGS.map((t) => (
            <SpringPress key={t.tag} onPress={() => router.replace('/discover')} haptic>
              <View style={styles.tagPill}>
                <Text style={styles.tagText}>#{t.tag}</Text>
                <Text style={styles.tagCount}>{formatCount(t.posts)}</Text>
              </View>
            </SpringPress>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.View style={[styles.pullOrbit, pullStyle]}>
        <OrbitRefresh size={40} progress={1} active={refreshing} />
      </Animated.View>
      {refreshing ? (
        <View style={styles.refreshBanner}>
          <OrbitRefresh size={30} progress={1} active />
          <Text style={styles.refreshText}>Orbiting back with fresh posts…</Text>
        </View>
      ) : null}
      <ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad, paddingBottom: 0 }}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>{greeting(now).toUpperCase()}</Text>
              <Text style={[type.display, styles.hello, { fontSize: r.display.fontSize }]}>Orbit</Text>
              <Text style={styles.sub}>
                Your people, your moments
                {user?.name ? ` · hi, ${user.name.split(' ')[0]}` : guest ? ' · guest visit' : ''}
              </Text>
            </View>
            <IconButton label="↻" onPress={doRefresh} />
            <IconButton label="⚙️" onPress={() => router.push('/settings')} />
          </View>
        </View>

        {postedBanner ? (
          <View style={{ paddingHorizontal: r.pad, marginTop: spacing.md }}>
            <Text style={styles.postedBanner}>Your post is live at the top of the feed. 🛰️</Text>
          </View>
        ) : null}
        {refreshNote ? (
          <View style={{ paddingHorizontal: r.pad, marginTop: spacing.md }}>
            <Text style={styles.refreshNote}>{refreshNote}</Text>
          </View>
        ) : null}

        <View style={{ paddingHorizontal: r.pad, marginTop: spacing.lg }}>{storiesRail}</View>

        <View style={{ padding: r.pad }}>
          {r.twoPane ? (
            <View style={styles.twoPane}>
              <View style={{ flex: 1.6 }}>{feed}</View>
              <View style={{ flex: 1 }}>{sidePane}</View>
            </View>
          ) : (
            feed
          )}
        </View>
      </ScrollView>
      <TabBar active="feed" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  pullOrbit: { alignItems: 'center', height: 0, overflow: 'visible', zIndex: 5 },
  refreshBanner: {
    alignItems: 'center',
    backgroundColor: palette.violetSoft,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  refreshText: { ...type.bodyStrong, color: palette.primary },
  refreshNote: { ...type.bodyStrong, color: palette.success, textAlign: 'center' },
  postedBanner: {
    ...type.bodyStrong,
    backgroundColor: palette.cyanSoft,
    borderRadius: 16,
    color: palette.cyanDeep,
    overflow: 'hidden',
    padding: spacing.md,
    textAlign: 'center',
  },
  headerRow: { alignItems: 'flex-start', flexDirection: 'row', gap: spacing.sm },
  kicker: { ...type.label, color: palette.violetDeep },
  hello: { color: palette.ink, marginTop: 2 },
  sub: { ...type.body, color: palette.body, marginTop: 4 },
  rail: { marginHorizontal: -20, paddingHorizontal: 20 },
  storyTile: { alignItems: 'center', width: 72 },
  yourStory: { position: 'relative' },
  yourStoryPlus: {
    alignItems: 'center',
    backgroundColor: palette.violet,
    borderColor: '#FFFFFF',
    borderRadius: 999,
    borderWidth: 2,
    bottom: 0,
    height: 22,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    width: 22,
  },
  yourStoryPlusText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  storyName: { color: palette.body, fontSize: 12, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  twoPane: { flexDirection: 'row', gap: spacing.lg },
  sideTitle: { ...type.title, color: palette.ink, fontSize: 20, marginBottom: spacing.md },
  mutedText: { ...type.body, color: palette.body },
  suggestRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  suggestName: { ...type.bodyStrong, color: palette.ink },
  suggestMeta: { ...type.body, color: palette.body, fontSize: 13 },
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
  tagPill: {
    backgroundColor: palette.violetSoft,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  tagText: { color: palette.violetDeep, fontSize: 14, fontWeight: '800' },
  tagCount: { color: palette.body, fontSize: 13 },
});
