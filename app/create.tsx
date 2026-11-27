import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { suggestCaptions } from '@/lib/ai';
import { DEMO_PHOTO_CHOICES } from '@/lib/data';
import { SUGGESTED_CAPTION_PROMPTS } from '@/lib/demoai';
import { demoPhotoSource, PHOTO_GRADIENTS, PHOTO_LABELS } from '@/lib/photos';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import type { PhotoKey } from '@/lib/types';
import {
  BouncingDots,
  Chip,
  DemoBadge,
  GhostButton,
  Header,
  LiveBadge,
  PrimaryButton,
  Skeleton,
  StyledInput,
} from '@/components/ui';

/**
 * Create a post — pick a photo from the library or choose a seeded
 * demo photo, write a caption, ask for caption suggestions (3, tap to
 * use), then post. The new post lands at the top of the feed with a
 * banner right where the user is looking.
 */
export default function CreateScreen() {
  const { addPost, addStory } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [photoKey, setPhotoKey] = useState<PhotoKey | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestSource, setSuggestSource] = useState<'live' | 'demo' | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postedNote, setPostedNote] = useState<string | null>(null);
  const [asStory, setAsStory] = useState(false);

  async function pickFromLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;
    setPhotoUri(result.assets[0].uri);
    setPhotoKey(null);
    setError(null);
  }

  async function handleSuggest() {
    setSuggesting(true);
    setError(null);
    try {
      const result = await suggestCaptions(caption || 'a photo moment with friends');
      setSuggestions(result.captions);
      setSuggestSource(result.source);
    } catch {
      setError('Could not suggest captions right now — try writing your own.');
    } finally {
      setSuggesting(false);
    }
  }

  function handlePost() {
    if (!photoKey && !photoUri) {
      setError('Pick a photo first — from your library or a demo photo below.');
      return;
    }
    if (!caption.trim()) {
      setError('Add a caption so friends know what this moment is.');
      return;
    }
    if (asStory) {
      addStory({ photoKey, photoUri, text: caption });
      setPostedNote('Your story is live — it disappears after 24 hours.');
    } else {
      addPost({ caption, photoKey, photoUri });
      setPostedNote('Posted! It is at the top of your feed now.');
    }
    setTimeout(() => {
      router.replace({ pathname: '/', params: { justPosted: '1' } });
    }, 900);
  }

  const previewSource = photoUri ? { uri: photoUri } : photoKey ? demoPhotoSource(photoKey) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ padding: r.pad }}>
          <Header title="Create" onBack={() => router.back()} />

          <Text style={styles.sectionTitle}>Your photo</Text>
          {previewSource ? (
            <Image source={previewSource} style={styles.preview} />
          ) : photoKey ? (
            <View style={[styles.preview, { backgroundColor: PHOTO_GRADIENTS[photoKey][0] }]}>
              <Text style={styles.previewLabel}>{PHOTO_LABELS[photoKey]}</Text>
            </View>
          ) : (
            <View style={styles.previewEmpty}>
              <Text style={styles.previewEmptyText}>No photo picked yet</Text>
            </View>
          )}
          <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
            <PrimaryButton label="Pick a photo from your library" onPress={() => void pickFromLibrary()} />
          </View>

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Or use a demo photo</Text>
          <View style={styles.demoRow}>
            {DEMO_PHOTO_CHOICES.map((choice) => {
              const src = demoPhotoSource(choice.key);
              const selected = photoKey === choice.key && !photoUri;
              return (
                <Chip
                  key={choice.key}
                  label={src ? choice.label : `${choice.label} (tile)`}
                  selected={selected}
                  onPress={() => {
                    setPhotoKey(choice.key);
                    setPhotoUri(null);
                    setError(null);
                  }}
                />
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Caption</Text>
          <StyledInput
            placeholder="What is happening in this moment?"
            value={caption}
            onChangeText={setCaption}
            multiline
            style={{ minHeight: 96, textAlignVertical: 'top', paddingTop: 16 }}
          />
          <View style={{ marginTop: spacing.sm, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {SUGGESTED_CAPTION_PROMPTS.slice(0, 3).map((prompt) => (
              <Chip
                key={prompt}
                label={prompt}
                selected={false}
                onPress={() => setCaption(prompt)}
              />
            ))}
          </View>

          <View style={{ marginTop: spacing.md }}>
            <GhostButton
              label={suggesting ? 'Thinking…' : '✦ Suggest captions'}
              onPress={() => void handleSuggest()}
              disabled={suggesting}
            />
          </View>
          {suggesting ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              <Skeleton width="100%" height={56} />
              <Skeleton width="85%" height={56} />
              <Skeleton width="70%" height={56} />
              <BouncingDots />
            </View>
          ) : null}
          {suggestions.length > 0 ? (
            <Animated.View entering={FadeInDown.springify()} style={{ marginTop: spacing.md, gap: spacing.sm }}>
              <View style={styles.suggestHead}>
                <Text style={styles.suggestTitle}>Tap one to use it</Text>
                {suggestSource === 'live' ? <LiveBadge /> : <DemoBadge />}
              </View>
              {suggestions.map((s) => (
                <GhostButton
                  key={s}
                  label={s}
                  onPress={() => {
                    setCaption(s);
                    setSuggestions([]);
                  }}
                />
              ))}
            </Animated.View>
          ) : null}

          <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
            <GhostButton
              label={asStory ? 'Posting as a story (24h) ✓' : 'Post as a story instead (24h)'}
              onPress={() => setAsStory(!asStory)}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {postedNote ? <Text style={styles.note}>{postedNote}</Text> : null}
            <PrimaryButton
              label={asStory ? 'Share story' : 'Share post'}
              onPress={handlePost}
              disabled={!!postedNote}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  sectionTitle: { ...type.title, color: palette.ink, marginBottom: spacing.md },
  preview: {
    alignItems: 'center',
    borderRadius: 28,
    height: 320,
    justifyContent: 'center',
    width: '100%',
  },
  previewLabel: { color: '#FFFFFF', fontFamily: 'Unbounded_800ExtraBold', fontSize: 22 },
  previewEmpty: {
    alignItems: 'center',
    backgroundColor: palette.primaryPale,
    borderColor: palette.line,
    borderRadius: 28,
    borderWidth: 1,
    height: 200,
    justifyContent: 'center',
  },
  previewEmptyText: { ...type.body, color: palette.body },
  demoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  suggestHead: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  suggestTitle: { ...type.subtitle, color: palette.ink },
  error: { ...type.bodyStrong, color: palette.error, textAlign: 'center' },
  note: { ...type.bodyStrong, color: palette.success, textAlign: 'center' },
});
