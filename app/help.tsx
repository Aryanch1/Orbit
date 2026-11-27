import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { Card, GhostButton, Header, SectionHeader } from '@/components/ui';

/** Help & support — how Orbit works, screen by screen. */
export default function HelpScreen() {
  const router = useRouter();
  const r = useResponsive();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
      >
        <View style={{ padding: r.pad }}>
          <Header title="Help" onBack={() => router.back()} />
          <SectionHeader kicker="Orbit" title="How it works" />

          <View style={{ gap: spacing.md }}>
            <Card>
              <Text style={styles.cardTitle}>🛰️ Feed</Text>
              <Text style={styles.cardBody}>
                Stories sit in the rail up top — tap one to watch it, and it disappears after 24
                hours. Below, photo posts from people you follow. Tap the heart to like, the
                speech bubble to comment, the star to save.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>＋ Create</Text>
              <Text style={styles.cardBody}>
                Pick a photo from your library or a demo photo, write a caption, and tap “Suggest
                captions” for three ideas — tap one to use it. Share as a post for the feed, or as
                a story that lasts 24 hours.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>◎ Discover</Text>
              <Text style={styles.cardBody}>
                Suggested people to follow, trending tags, and every photo in orbit. Tap a tag to
                filter the feed by it.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>🔔 Alerts</Text>
              <Text style={styles.cardBody}>
                Likes, follows and comments on your moments, newest first. Tap one to open the
                post or the person behind it.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>◉ Profile</Text>
              <Text style={styles.cardBody}>
                Your photo grid, follower counts, and a follow button on other people’s profiles.
                Your own profile is where your posts live.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>👤 Accounts</Text>
              <Text style={styles.cardBody}>
                Sign in with Google or an email account to keep your posts saved across visits.
                Guest mode works fully for one visit and never remembers you. Your data lives under
                your own account and nobody else can see it.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>🕘 History</Text>
              <Text style={styles.cardBody}>
                Posts you liked, commented on, or shared are saved here for one-tap re-use. Clear
                it any time from Settings.
              </Text>
            </Card>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <GhostButton label="Back to Feed" onPress={() => router.replace('/')} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  cardTitle: { ...type.subtitle, color: palette.ink },
  cardBody: { ...type.body, color: palette.body, marginTop: 4 },
});
