import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, Header, PersonAvatar, PostPhoto, PrimaryButton, StyledInput } from '@/components/ui';
import { formatCount, timeAgo } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';

/** Post detail — the photo big, then its comments, then add your own. */
export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { postById, personById, commentsForPost, addComment, toggleLike } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [text, setText] = useState('');
  const [postedNote, setPostedNote] = useState<string | null>(null);
  const post = postById(id);
  const author = post ? personById(post.authorId) : undefined;
  const comments = post ? commentsForPost(post.id) : [];

  if (!post || !author) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: r.pad }}>
          <Header title="Post" onBack={() => router.back()} />
          <EmptyState
            glyph="🛰️"
            title="That post is gone"
            body="It may have been cleared with the demo data. The feed has plenty more moments."
            actionLabel="Back to Feed"
            onAction={() => router.replace('/')}
          />
        </View>
      </SafeAreaView>
    );
  }

  function handleAddComment() {
    if (!text.trim()) return;
    if (!post) return;
    addComment(post.id, text);
    setText('');
    setPostedNote('Comment posted — it is right below.');
    setTimeout(() => setPostedNote(null), 2500);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ padding: r.pad }}>
          <Header title="Post" onBack={() => router.back()} />
          <View style={styles.authorRow}>
            <PersonAvatar person={author} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={styles.authorName}>{author.name}</Text>
              <Text style={styles.authorMeta}>
                @{author.username} · {timeAgo(post.createdAt)}
              </Text>
            </View>
            <Text style={styles.likeCount}>{formatCount(post.likes)} ♥</Text>
          </View>
          <PostPhoto post={post} height={380} radius={28} />
          <Text style={styles.caption}>
            <Text style={styles.captionName}>{author.name} </Text>
            {post.caption}
          </Text>
          <View style={{ marginTop: spacing.md }}>
            <PrimaryButton
              label={post.likedByMe ? '♥ Liked — tap to unlike' : '♡ Like this post'}
              onPress={() => toggleLike(post.id)}
            />
          </View>

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
            Comments · {comments.length}
          </Text>
          {comments.length === 0 ? (
            <Text style={styles.mutedText}>No comments yet — be the first to say something kind.</Text>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {comments.map((comment, i) => {
                const commenter = personById(comment.authorId);
                if (!commenter) return null;
                return (
                  <Animated.View key={comment.id} entering={FadeInDown.springify().delay(i * 50)}>
                    <View style={styles.commentRow}>
                      <PersonAvatar person={commenter} size={40} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.commentText}>
                          <Text style={styles.commentName}>{commenter.name} </Text>
                          {comment.text}
                        </Text>
                        <Text style={styles.commentMeta}>{timeAgo(comment.createdAt)}</Text>
                      </View>
                    </View>
                  </Animated.View>
                );
              })}
            </View>
          )}

          <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
            <StyledInput
              placeholder="Add a comment…"
              value={text}
              onChangeText={setText}
              multiline
              style={{ minHeight: 56 }}
            />
            {postedNote ? <Text style={styles.note}>{postedNote}</Text> : null}
            <PrimaryButton label="Post comment" onPress={handleAddComment} disabled={!text.trim()} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  authorRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  authorName: { ...type.bodyStrong, color: palette.ink },
  authorMeta: { ...type.body, color: palette.body, fontSize: 13, marginTop: 1 },
  likeCount: { ...type.bodyStrong, color: palette.like },
  caption: { ...type.body, color: palette.body, marginTop: spacing.md },
  captionName: { ...type.bodyStrong, color: palette.ink },
  sectionTitle: { ...type.title, color: palette.ink, marginBottom: spacing.md },
  mutedText: { ...type.body, color: palette.body },
  commentRow: {
    alignItems: 'flex-start',
    backgroundColor: palette.surface,
    borderColor: palette.line,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  commentText: { ...type.body, color: palette.body },
  commentName: { ...type.bodyStrong, color: palette.ink },
  commentMeta: { ...type.body, color: palette.muted, fontSize: 12, marginTop: 2 },
  note: { ...type.bodyStrong, color: palette.success, textAlign: 'center' },
});
