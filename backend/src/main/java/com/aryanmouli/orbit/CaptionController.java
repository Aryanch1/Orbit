package com.aryanmouli.orbit;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Caption endpoints. Each answers with a live Gemini result when
 * GEMINI_API_KEY is set, and with the honest on-device demo result
 * otherwise — the app always says which mode answered.
 */
@RestController
public class CaptionController {

  private final CaptionService service;

  public CaptionController(CaptionService service) {
    this.service = service;
  }

  @GetMapping("/api/health")
  public CaptionDtos.HealthResponse health() {
    return new CaptionDtos.HealthResponse("ok", service.isDemoMode());
  }

  @GetMapping("/health")
  public CaptionDtos.HealthResponse healthShort() {
    return health();
  }

  @PostMapping(value = "/api/caption", consumes = MediaType.APPLICATION_JSON_VALUE)
  public CaptionDtos.CaptionResponse caption(@RequestBody CaptionDtos.CaptionRequest request) {
    if (request == null || request.topic() == null || request.topic().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Topic must not be empty");
    }
    return service.caption(request);
  }
}
