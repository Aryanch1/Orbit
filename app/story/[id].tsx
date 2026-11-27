import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { demoPhotoSource, PHOTO_GRADIENTS, PHOTO_LABELS } from '@/lib/photos';
import { isStoryExpired, storyCountdownLabel } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type } from '@/lib/theme';
import { PersonAvatar } from '@/components/ui';

const STORY_DURATION_MS = 6000;

/**
 * Story viewer — full-screen, progress bars, 24h countdown, closes at
 * the end. An expired story (older than 24h) never plays: it shows the
 * expired state instead.
 */
export default function StoryViewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { stories, personById, liveStories } = useApp();
  const router = useRouter();
  const story = stories.find((s) => s.id === id);
  const [now, setNow] = useState(() => Date.now());
  const progress = useSharedValue(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const siblings = story ? liveStories.filter((s) => s.authorId === story.authorId) : [];
  const index = story ? siblings.findIndex((s) => s.id === story.id) : -1;

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!story || isStoryExpired(story.createdAt, now)) return undefined;
    progress.value = withTiming(1, { duration: STORY_DURATION_MS });
    timerRef.current = setTimeout(() => {
      goNext();
    }, STORY_DURATION_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story?.id]);

  function goNext() {
    if (index >= 0 && index < siblings.length - 1) {
      router.replace(`/story/${siblings[index + 1].id}`);
    } else {
      router.back();
    }
  }

  function goPrev() {
    if (index > 0) {
      router.replace(`/story/${siblings[index - 1].id}`);
    }
  }

  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  if (!story) {
    return (
      <SafeAreaView style={styles.dark}>
        <View style={styles.center}>
          <Text style={styles.darkTitle}>Story not found</Text>
          <Text style={styles.darkBody}>It may have expired — stories last 24 hours.</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.darkLink}>Back to Feed ›</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isStoryExpired(story.createdAt, now)) {
    return (
      <SafeAreaView style={styles.dark}>
        <View style={styles.center}>
          <Text style={styles.darkTitle}>This story has expired</Text>
          <Text style={styles.darkBody}>Stories disappear after 24 hours — this one has orbited away.</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.darkLink}>Back to Feed ›</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const author = personById(story.authorId);
  const source = story.photoUri
    ? { uri: story.photoUri }
    : story.photoKey
      ? demoPhotoSource(story.photoKey)
      : null;

  return (
    <SafeAreaView style={styles.dark}>
      <View style={styles.progressRow}>
        {siblings.map((s, i) => (
          <View key={s.id} style={styles.progressTrack}>
            {i < index ? (
              <View style={[styles.progressFill, { width: '100%' }]} />
            ) : i === index ? (
              <Animated.View style={[styles.progressFill, barStyle]} />
            ) : null}
          </View>
        ))}
      </View>
      <View style={styles.authorRow}>
        {author ? <PersonAvatar person={author} size={40} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.authorName}>{author?.name ?? 'Friend'}</Text>
          <Text style={styles.countdown}>{storyCountdownLabel(story.createdAt, now)}</Text>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>

      <Pressable style={styles.media} onPress={goNext}>
        {source ? (
          <Image source={source} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.gradientFallback, { backgroundColor: story.photoKey ? PHOTO_GRADIENTS[story.photoKey][0] : palette.primary }]}>
            <Text style={styles.fallbackLabel}>
              {story.photoKey ? PHOTO_LABELS[story.photoKey] : 'Story'}
            </Text>
          </View>
        )}
        {story.text ? (
          <View style={styles.captionBar}>
            <Text style={styles.caption}>{story.text}</Text>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.navRow}>
        <Pressable onPress={goPrev} disabled={index <= 0} style={styles.navButton}>
          <Text style={[styles.navText, index <= 0 && styles.navDisabled]}>‹ Prev</Text>
        </Pressable>
        <Pressable onPress={goNext} style={styles.navButton}>
          <Text style={styles.navText}>{index < siblings.length - 1 ? 'Next ›' : 'Done ✓'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dark: { backgroundColor: '#1B1B2F', flex: 1, padding: spacing.md },
  center: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: spacing.lg },
  darkTitle: { ...type.title, color: '#FFFFFF', textAlign: 'center' },
  darkBody: { ...type.body, color: 'rgba(255,255,255,0.75)', marginTop: spacing.sm, textAlign: 'center' },
  darkLink: { ...type.bodyStrong, color: palette.cyan, marginTop: spacing.lg },
  progressRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  progressTrack: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    flex: 1,
    height: 4,
    overflow: 'hidden',
  },
  progressFill: { backgroundColor: '#FFFFFF', borderRadius: 999, height: '100%' },
  authorRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  authorName: { ...type.bodyStrong, color: '#FFFFFF' },
  countdown: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 1 },
  close: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  media: { borderRadius: 28, flex: 1, overflow: 'hidden' },
  image: { height: '100%', width: '100%' },
  gradientFallback: { alignItems: 'center', justifyContent: 'center' },
  fallbackLabel: { color: '#FFFFFF', fontFamily: 'Unbounded_800ExtraBold', fontSize: 24 },
  captionBar: {
    backgroundColor: 'rgba(27,27,47,0.65)',
    bottom: 0,
    left: 0,
    padding: spacing.md,
    position: 'absolute',
    right: 0,
  },
  caption: { ...type.bodyStrong, color: '#FFFFFF' },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  navButton: { padding: spacing.sm },
  navText: { ...type.bodyStrong, color: '#FFFFFF' },
  navDisabled: { color: 'rgba(255,255,255,0.35)' },
});
