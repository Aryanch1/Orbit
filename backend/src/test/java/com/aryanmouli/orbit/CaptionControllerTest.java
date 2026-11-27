package com.aryanmouli.orbit;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CaptionControllerTest {

  @Autowired
  private MockMvc mockMvc;

  @Test
  void healthReturnsOk() throws Exception {
    mockMvc.perform(get("/health"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("ok"))
        .andExpect(jsonPath("$.demo").value(true));
    mockMvc.perform(get("/api/health"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("ok"));
  }

  @Test
  void captionReturnsThreeCaptionsAndDemoSourceWithoutKey() throws Exception {
    mockMvc.perform(post("/api/caption")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"topic\": \"sunset at the beach\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.captions.length()").value(3))
        .andExpect(jsonPath("$.hashtags.length()").value(3))
        .andExpect(jsonPath("$.source").value("demo"));
  }

  @Test
  void missingTopicReturns400() throws Exception {
    mockMvc.perform(post("/api/caption")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{}"))
        .andExpect(status().isBadRequest());
    mockMvc.perform(post("/api/caption")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"topic\": \"   \"}"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void captionContentTypeIsJson() throws Exception {
    mockMvc.perform(post("/api/caption")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"topic\": \"sunset at the beach\", \"mood\": \"peaceful\"}"))
        .andExpect(status().isOk())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
  }

  @Test
  void unknownRouteReturns404() throws Exception {
    mockMvc.perform(get("/api/does-not-exist"))
        .andExpect(status().isNotFound());
  }
}
