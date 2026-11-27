package com.aryanmouli.orbit;

import java.util.List;

/** Request/response shapes for the Orbit caption service. */
public final class CaptionDtos {
  private CaptionDtos() {}

  public record CaptionRequest(String topic, String mood, String photoDescription) {}

  public record CaptionResponse(List<String> captions, List<String> hashtags, String source) {}

  public record HealthResponse(String status, boolean demo) {}
}
