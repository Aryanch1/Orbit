package com.aryanmouli.orbit;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Orchestrates caption generation. Tries the live Gemini call first
 * when a key is configured, and falls back to the honest on-device
 * demo writer on any failure — the request never fails, and the
 * response always says which mode answered.
 */
@Service
public class CaptionService {

  private static final String CAPTION_SYSTEM =
      "You write social media captions. "
          + "Reply with ONLY a JSON object, no markdown fences, no extra text, with exactly these fields: "
          + "captions (an array of exactly 3 short caption suggestions, each 1-2 sentences), "
          + "hashtags (an array of 3-5 hashtag strings, each starting with #). "
          + "Use ONLY the details given: the topic, the mood if given, and the photo description if given. "
          + "Never invent a place, person, or fact. Warm, natural, and varied in style.";

  private final GeminiClient gemini;
  private final CaptionWriter writer;

  public CaptionService(GeminiClient gemini, CaptionWriter writer) {
    this.gemini = gemini;
    this.writer = writer;
  }

  /** True when no Gemini key is configured, so answers come from the demo writer. */
  public boolean isDemoMode() {
    return !gemini.isConfigured();
  }

  public CaptionDtos.CaptionResponse caption(CaptionDtos.CaptionRequest req) {
    String topic = req.topic() == null ? "" : req.topic().trim();
    String mood = req.mood() == null ? "" : req.mood().trim();
    String photoDescription = req.photoDescription() == null ? "" : req.photoDescription().trim();

    CaptionWriter.CaptionResult demo = writer.write(topic, mood, photoDescription);
    if (gemini.isConfigured()) {
      try {
        String userText = "Topic: " + topic
            + "\nMood: " + (mood.isBlank() ? "(not given)" : mood)
            + "\nPhoto description: " + (photoDescription.isBlank() ? "(not given)" : photoDescription);
        JsonNode data = gemini.chatJson(CAPTION_SYSTEM, userText);
        List<String> captions = textList(data.path("captions"));
        List<String> hashtags = textList(data.path("hashtags"));
        if (captions.size() == 3 && hashtags.size() >= 3 && hashtags.size() <= 5) {
          return new CaptionDtos.CaptionResponse(captions, hashtags, "live");
        }
      } catch (Exception e) {
        // Live failed — fall through to the demo writer.
      }
    }
    return new CaptionDtos.CaptionResponse(demo.captions(), demo.hashtags(), "demo");
  }

  private static List<String> textList(JsonNode node) {
    List<String> out = new ArrayList<>();
    if (node.isArray()) {
      for (JsonNode item : node) {
        if (item.isTextual() && !item.asText().isBlank()) {
          out.add(item.asText().trim());
        }
      }
    }
    return out;
  }
}
