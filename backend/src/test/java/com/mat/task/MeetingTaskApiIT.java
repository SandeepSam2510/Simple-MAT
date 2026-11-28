package com.mat.task;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mat.support.ApiIntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

class MeetingTaskApiIT extends ApiIntegrationTest {

    private static final String TASKS = "/api/v1/meetings/{meetingId}/tasks";
    private static final String TASK = "/api/v1/meetings/{meetingId}/tasks/{taskId}";
    private static final String BODY = "{\"title\":\"Changed\",\"assigneeName\":\"Sheba\"}";

    private long meetingId;
    private long taskId;

    @BeforeEach
    void seed() throws Exception {
        meetingId = createMeeting("Sheba", "M", "2026-09-10", "Sheba", "Rahul");
        taskId = addTask("Sheba", meetingId, "Prepare presentation", "Rahul");
    }

    @Test
    void creatorAddsATaskAsToDoEvenIfAStatusIsSent() throws Exception {
        mvc.perform(postAs("Sheba", TASKS,
                        "{\"title\":\"Design\",\"assigneeName\":\"rahul\",\"status\":\"COMPLETED\"}", meetingId))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("TO_DO"))
                .andExpect(jsonPath("$.assigneeName").value("Rahul"))
                .andExpect(jsonPath("$.meetingId").value(meetingId));
    }

    @Test
    void creatorEditsWithoutChangingStatusAndDeletes() throws Exception {
        jdbc.update("UPDATE task SET status = 'IN_PROGRESS' WHERE id = ?", taskId);

        mvc.perform(putAs("Sheba", TASK, BODY, meetingId, taskId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Changed"))
                .andExpect(jsonPath("$.assigneeName").value("Sheba"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        mvc.perform(deleteAs("Sheba", TASK, meetingId, taskId)).andExpect(status().isNoContent());
        mvc.perform(getAs("Sheba", "/api/v1/meetings/{id}", meetingId)).andExpect(jsonPath("$.tasks").isEmpty());
    }

    @Test
    void othersAreRefusedAndNothingChanges() throws Exception {
        expect(postAs("Rahul", TASKS, BODY, meetingId), 403, "NOT_MEETING_CREATOR");
        expect(putAs("Rahul", TASK, BODY, meetingId, taskId), 403, "NOT_MEETING_CREATOR");
        expect(deleteAs("Rahul", TASK, meetingId, taskId), 403, "NOT_MEETING_CREATOR");
        assertUnchanged();
    }

    @Test
    void refusesInvalidInput() throws Exception {
        for (String body : new String[] {
                "{\"assigneeName\":\"Rahul\"}",
                "{\"title\":\" \",\"assigneeName\":\"Rahul\"}",
                "{\"title\":\"x\"}",
                "{\"title\":\"" + "a".repeat(201) + "\",\"assigneeName\":\"Rahul\"}"}) {
            expect(postAs("Sheba", TASKS, body, meetingId), 400, "VALIDATION_FAILED");
            expect(putAs("Sheba", TASK, body, meetingId, taskId), 400, "VALIDATION_FAILED");
        }
        assertUnchanged();
    }

    @Test
    void refusesAnAssigneeWhoIsNotAnAttendee() throws Exception {
        String body = "{\"title\":\"x\",\"assigneeName\":\"John\"}";
        expect(postAs("Sheba", TASKS, body, meetingId), 422, "ASSIGNEE_NOT_ATTENDEE");
        expect(putAs("Sheba", TASK, body, meetingId, taskId), 422, "ASSIGNEE_NOT_ATTENDEE");
        assertUnchanged();
    }

    @Test
    void reportsMissingMeetingsAndTasks() throws Exception {
        long otherMeeting = createMeeting("Sheba", "Other", "2026-09-11", "Sheba");

        expect(postAs("Sheba", TASKS, BODY, 999), 404, "MEETING_NOT_FOUND");
        expect(putAs("Sheba", TASK, BODY, meetingId, 999), 404, "TASK_NOT_FOUND");
        expect(putAs("Sheba", TASK, BODY, otherMeeting, taskId), 404, "TASK_NOT_FOUND");
        expect(deleteAs("Sheba", TASK, otherMeeting, taskId), 404, "TASK_NOT_FOUND");
        expect(deleteAs("Sheba", TASK, 999, taskId), 404, "MEETING_NOT_FOUND");
        assertUnchanged();
    }

    private void expect(MockHttpServletRequestBuilder request, int status, String code) throws Exception {
        mvc.perform(request)
                .andExpect(status().is(status))
                .andExpect(jsonPath("$.code").value(code));
    }

    private void assertUnchanged() {
        assertThat(jdbc.queryForList("SELECT title FROM task", String.class))
                .containsExactly("Prepare presentation");
    }
}
