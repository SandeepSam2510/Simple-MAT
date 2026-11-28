package com.mat.support;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mat.task.TaskQueryService;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Failures that apply across endpoints: no current person, and unexpected errors. */
class RequestFailureApiIT extends ApiIntegrationTest {

    @MockitoBean
    private TaskQueryService taskQueryService;

    @Test
    void everyWriteNeedsACurrentPersonAndChangesNothing() throws Exception {
        long meetingId = createMeeting("Sheba", "M", "2026-09-10", "Sheba");
        long taskId = addTask("Sheba", meetingId, "Original", "Sheba");
        String task = "{\"title\":\"Changed\",\"assigneeName\":\"Sheba\"}";

        List<MockHttpServletRequestBuilder> writes = List.of(
                json(post("/api/v1/meetings"), "{\"title\":\"x\",\"date\":\"2026-09-11\"}"),
                json(post("/api/v1/meetings/{id}/tasks", meetingId), task),
                json(put("/api/v1/meetings/{id}/tasks/{task}", meetingId, taskId), task),
                delete("/api/v1/meetings/{id}/tasks/{task}", meetingId, taskId),
                json(patch("/api/v1/tasks/{task}/status", taskId), "{\"status\":\"COMPLETED\"}"));
        for (MockHttpServletRequestBuilder write : writes) {
            mvc.perform(write)
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("PERSON_NAME_MISSING"));
        }

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM meeting", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForList("SELECT CONCAT(title, ' ', status) FROM task", String.class))
                .containsExactly("Original TO_DO");
    }

    @Test
    void unexpectedErrorsAreReportedWithoutInternalDetail() throws Exception {
        when(taskQueryService.myTasks(any())).thenThrow(new IllegalStateException("secret internal detail"));

        String body = mvc.perform(getAs("Sheba", "/api/v1/me/tasks"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);

        assertThat(body).doesNotContain("secret", "IllegalStateException");
    }
}
