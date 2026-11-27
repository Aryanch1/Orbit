import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabBar } from '@/components/tabbar';
import { EmptyState, GhostButton, Header, PersonAvatar, PostPhoto, SpringPress } from '@/components/ui';
import { formatCount } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';

/** Profile — avatar, bio, follower counts, follow toggle, photo grid. */
export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { personById, posts, isFollowing, toggleFollow, me, user, guest } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [followNote, setFollowNote] = useState<string | null>(null);
  const person = personById(id);
  const isMe = id === 'me' || (user && person?.id === 'me');
  const ownPosts = person ? posts.filter((p) => p.authorId === person.id) : [];

  if (!person) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: r.pad }}>
          <Header title="Profile" onBack={() => router.back()} />
          <EmptyState
            glyph="🛰️"
            title="No such person here"
            body="They may have been cleared with the demo data."
            actionLabel="Back to Feed"
            onAction={() => router.replace('/')}
          />
        </View>
      </SafeAreaView>
    );
  }

  function handleFollow() {
    if (!person) return;
    toggleFollow(person.id);
    setFollowNote(
      isFollowing(person.id) ? `Unfollowed ${person.name}.` : `Following ${person.name}.`,
    );
    setTimeout(() => setFollowNote(null), 2500);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <Header title={isMe ? 'Your profile' : person.name} onBack={() => router.back()} />
          <View style={styles.head}>
            <PersonAvatar person={person} size={96} />
            <Text style={styles.name}>{person.name}</Text>
            <Text style={styles.username}>@{person.username}</Text>
            <Text style={styles.bio}>{person.bio}</Text>
            <View style={styles.counts}>
              <View style={styles.count}>
                <Text style={styles.countNum}>{ownPosts.length}</Text>
                <Text style={styles.countLabel}>posts</Text>
              </View>
              <View style={styles.count}>
                <Text style={styles.countNum}>{formatCount(person.followers)}</Text>
                <Text style={styles.countLabel}>followers</Text>
              </View>
              <View style={styles.count}>
                <Text style={styles.countNum}>{formatCount(person.following)}</Text>
                <Text style={styles.countLabel}>following</Text>
              </View>
            </View>
            {followNote ? <Text style={styles.note}>{followNote}</Text> : null}
            {isMe ? (
              <View style={{ gap: spacing.sm, marginTop: spacing.md, width: '100%' }}>
                <GhostButton label="Edit profile in Settings" onPress={() => router.push('/settings')} />
                {guest ? (
                  <GhostButton label="Sign in to keep your posts" onPress={() => router.push('/welcome')} />
                ) : null}
              </View>
            ) : (
              <View style={{ marginTop: spacing.md, width: '100%' }}>
                <GhostButton
                  label={isFollowing(person.id) ? 'Following ✓ — tap to unfollow' : `Follow ${person.name.split(' ')[0]}`}
                  onPress={handleFollow}
                />
              </View>
            )}
          </View>

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Photos</Text>
          {ownPosts.length === 0 ? (
            <EmptyState
              glyph="📷"
              title={isMe ? 'You have not posted yet' : `${person.name.split(' ')[0]} has not posted yet`}
              body={isMe ? 'Share your first moment and it will live here.' : 'Check back soon — new moments orbit in all the time.'}
              actionLabel={isMe ? 'Create a post' : 'Back to Feed'}
              onAction={() => (isMe ? router.push('/create') : router.replace('/'))}
            />
          ) : (
            <View style={styles.grid}>
              {ownPosts.map((post) => (
                <SpringPress key={post.id} onPress={() => router.push(`/post/${post.id}`)} haptic style={styles.gridItem}>
                  <PostPhoto post={post} height={160} radius={20} />
                </SpringPress>
              ))}
            </View>
          )}
          <Text style={styles.meHint}>
            {isMe ? `Signed in as ${me.name} · ${user?.email ?? 'guest visit'}` : ''}
          </Text>
        </View>
      </ScrollView>
      <TabBar active="profile" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  head: { alignItems: 'center' },
  name: { ...type.title, color: palette.ink, marginTop: spacing.md, textAlign: 'center' },
  username: { ...type.body, color: palette.body, marginTop: 2 },
  bio: { ...type.body, color: palette.body, marginTop: spacing.sm, textAlign: 'center' },
  counts: { flexDirection: 'row', gap: spacing.xl, marginTop: spacing.lg },
  count: { alignItems: 'center' },
  countNum: { ...type.title, color: palette.ink, fontSize: 22 },
  countLabel: { ...type.caption, color: palette.muted },
  note: { ...type.bodyStrong, color: palette.success, marginTop: spacing.sm, textAlign: 'center' },
  sectionTitle: { ...type.title, color: palette.ink, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gridItem: { flexBasis: '31%', flexGrow: 1, minWidth: 100 },
  meHint: { ...type.caption, color: palette.muted, marginTop: spacing.lg, textAlign: 'center' },
});
