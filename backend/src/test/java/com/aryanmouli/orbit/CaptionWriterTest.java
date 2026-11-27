package com.aryanmouli.orbit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import org.junit.jupiter.api.Test;

class CaptionWriterTest {

  private final CaptionWriter writer = new CaptionWriter();

  @Test
  void demoCaptionsUseTopicWords() {
    CaptionWriter.CaptionResult result = writer.write("sunset at the beach", null, null);
    assertTrue(result.captions().stream().anyMatch(c -> c.contains("sunset at the beach")),
        "at least one caption should reuse the topic words");
  }

  @Test
  void returnsExactlyThreeCaptions() {
    CaptionWriter.CaptionResult result = writer.write("morning coffee", "calm", null);
    assertEquals(3, result.captions().size());
    assertTrue(result.captions().stream().noneMatch(String::isBlank));
  }

  @Test
  void hashtagsPresentAndWellFormed() {
    CaptionWriter.CaptionResult result = writer.write("sunset at the beach", null, null);
    assertTrue(result.hashtags().size() >= 3 && result.hashtags().size() <= 5,
        "expected 3-5 hashtags, got " + result.hashtags());
    assertTrue(result.hashtags().stream().allMatch(h -> h.startsWith("#") && h.length() > 1));
    assertTrue(result.hashtags().contains("#sunset"));
    assertTrue(result.hashtags().contains("#beach"));
  }

  @Test
  void emptyTopicHandled() {
    CaptionWriter.CaptionResult result = writer.write("   ", null, null);
    assertEquals(3, result.captions().size());
    assertTrue(result.captions().stream().noneMatch(String::isBlank));
    assertFalse(result.hashtags().isEmpty());
  }

  @Test
  void moodReflected() {
    CaptionWriter.CaptionResult result = writer.write("rainy afternoon", "cozy", null);
    assertTrue(result.captions().stream().anyMatch(c -> c.contains("cozy")),
        "at least one caption should reflect the mood");
  }

  @Test
  void photoDescriptionReflected() {
    CaptionWriter.CaptionResult result =
        writer.write("city lights", null, "golden hour over the skyline");
    assertTrue(result.captions().stream().anyMatch(c -> c.contains("golden hour over the skyline")),
        "at least one caption should reflect the photo description");
  }

  @Test
  void livePathSkippedWithoutKey() {
    GeminiClient unconfigured = new GeminiClient(
        "", "gemini-3.5-flash-lite",
        "https://generativelanguage.googleapis.com/v1beta/openai/",
        HttpClient.newHttpClient(), new ObjectMapper());
    CaptionService service = new CaptionService(unconfigured, writer);
    assertTrue(service.isDemoMode());
    CaptionDtos.CaptionResponse response =
        service.caption(new CaptionDtos.CaptionRequest("sunset at the beach", null, null));
    assertEquals("demo", response.source());
    assertEquals(3, response.captions().size());
  }
}
