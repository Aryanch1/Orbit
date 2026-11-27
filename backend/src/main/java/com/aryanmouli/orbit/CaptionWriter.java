package com.aryanmouli.orbit;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

/**
 * On-device demo caption writer: builds three caption suggestions and
 * 3-5 hashtags from exactly the topic, mood and photo description
 * given. Nothing is invented: the captions reuse the caller's own
 * words, and when a detail is missing the captions simply leave it
 * out instead of guessing it. Used as the honest demo fallback when
 * no Gemini key is set (source "demo"), and as the safety net when
 * the live call fails.
 */
@Service
public class CaptionWriter {

  private static final Set<String> STOPWORDS = Set.of(
      "a", "an", "the", "at", "in", "on", "of", "and", "to", "for", "with", "my", "our");

  public record CaptionResult(List<String> captions, List<String> hashtags) {}

  /** Builds demo captions and hashtags. An empty topic falls back to "today". */
  public CaptionResult write(String topic, String mood, String photoDescription) {
    String t = topic == null || topic.isBlank() ? "today" : topic.trim();
    String m = mood == null ? "" : mood.trim();
    String p = photoDescription == null ? "" : photoDescription.trim();

    String moodSentence = m.isBlank() ? "" : " Feeling " + m + ".";
    String photoSentence = p.isBlank() ? "" : " " + p;

    List<String> captions = List.of(
        t + "." + moodSentence + photoSentence,
        "Some moments say it best: " + t + "." + moodSentence,
        "Sharing " + t + " with the world." + photoSentence);

    List<String> hashtags = buildHashtags(t);
    return new CaptionResult(captions, hashtags);
  }

  /** Hashtags derived from the topic words, plus #orbit, padded to at least 3, capped at 5. */
  private List<String> buildHashtags(String topic) {
    LinkedHashSet<String> tags = new LinkedHashSet<>();
    for (String word : topic.toLowerCase().split("[^a-z0-9]+")) {
      if (word.length() >= 2 && !STOPWORDS.contains(word)) {
        tags.add("#" + word);
      }
      if (tags.size() >= 4) {
        break;
      }
    }
    tags.add("#orbit");
    for (String fallback : List.of("#moments", "#photooftheday")) {
      if (tags.size() >= 3) {
        break;
      }
      tags.add(fallback);
    }
    return new ArrayList<>(tags);
  }
}
