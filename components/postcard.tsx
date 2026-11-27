import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { formatCount, timeAgo } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type } from '@/lib/theme';
import type { Post } from '@/lib/types';
import { Card, DemoBadge, LikeHeart, PersonAvatar, PostPhoto, SpringPress } from './ui';

/** One photo post card — author row, big rounded photo, like/comment/save, caption. */
export function PostCard({ post, index }: { post: Post; index: number }) {
  const { personById, toggleLike, toggleSave, commentsForPost } = useApp();
  const router = useRouter();
  const author = personById(post.authorId);
  const [justLiked, setJustLiked] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const commentCount = commentsForPost(post.id).length;

  if (!author) return null;

  function handleLike() {
    toggleLike(post.id);
    if (!post.likedByMe) {
      setJustLiked(true);
      setTimeout(() => setJustLiked(false), 1800);
    }
  }

  function handleSave() {
    toggleSave(post.id);
    if (!post.savedByMe) {
      setSavedNote(true);
      setTimeout(() => setSavedNote(false), 1800);
    }
  }

  return (
    <Animated.View entering={FadeInDown.springify().delay(Math.min(index, 6) * 70)}>
      <Card flush style={styles.card}>
        <View style={styles.authorRow}>
          <SpringPress onPress={() => router.push(`/profile/${author.id}`)} haptic>
            <PersonAvatar person={author} size={44} />
          </SpringPress>
          <Pressable onPress={() => router.push(`/profile/${author.id}`)} style={{ flex: 1 }}>
            <Text style={styles.authorName}>{author.name}</Text>
            <Text style={styles.authorMeta}>
              @{author.username} · {timeAgo(post.createdAt)}
            </Text>
          </Pressable>
          {post.isDemo ? <DemoBadge /> : null}
        </View>
        <Pressable onPress={() => router.push(`/post/${post.id}`)}>
          <PostPhoto post={post} height={320} radius={28} />
        </Pressable>
        <View style={styles.actions}>
          <View style={styles.likeRow}>
            <LikeHeart liked={post.likedByMe} onPress={handleLike} />
            <Text style={styles.count}>
              {formatCount(post.likes)} {post.likes === 1 ? 'like' : 'likes'}
            </Text>
          </View>
          <SpringPress onPress={() => router.push(`/post/${post.id}`)} haptic>
            <View style={styles.actionPill}>
              <Text style={styles.actionGlyph}>💬</Text>
              <Text style={styles.actionText}>
                {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
              </Text>
            </View>
          </SpringPress>
          <SpringPress onPress={handleSave} haptic>
            <View style={[styles.actionPill, post.savedByMe && styles.actionPillSaved]}>
              <Text style={styles.actionGlyph}>{post.savedByMe ? '★' : '☆'}</Text>
              <Text style={styles.actionText}>{post.savedByMe ? 'Saved' : 'Save'}</Text>
            </View>
          </SpringPress>
        </View>
        {justLiked ? <Text style={styles.inlineNote}>Liked — nice orbit! ♥</Text> : null}
        {savedNote ? <Text style={styles.inlineNote}>Saved to your orbit.</Text> : null}
        <Pressable onPress={() => router.push(`/post/${post.id}`)}>
          <Text style={styles.caption} numberOfLines={4}>
            <Text style={styles.captionName}>{author.name} </Text>
            {post.caption}
          </Text>
        </Pressable>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  authorRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    paddingBottom: spacing.sm,
  },
  authorName: { ...type.bodyStrong, color: palette.ink },
  authorMeta: { ...type.body, color: palette.body, fontSize: 13, marginTop: 1 },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    paddingBottom: spacing.sm,
    flexWrap: 'wrap',
  },
  likeRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  count: { ...type.bodyStrong, color: palette.ink },
  actionPill: {
    alignItems: 'center',
    backgroundColor: palette.primaryPale,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  actionPillSaved: { backgroundColor: palette.cyanSoft },
  actionGlyph: { fontSize: 16 },
  actionText: { ...type.bodyStrong, color: palette.ink, fontSize: 13 },
  inlineNote: { color: palette.success, fontSize: 13, fontWeight: '700', paddingHorizontal: spacing.md },
  caption: { ...type.body, color: palette.body, padding: spacing.md, paddingTop: spacing.sm },
  captionName: { ...type.bodyStrong, color: palette.ink },
});
