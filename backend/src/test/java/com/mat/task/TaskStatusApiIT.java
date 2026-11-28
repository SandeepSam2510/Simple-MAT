package com.mat.task;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mat.support.ApiIntegrationTest;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TaskStatusApiIT extends ApiIntegrationTest {

    private static final String STATUS = "/api/v1/tasks/{taskId}/status";
    private static final String COMPLETED = "{\"status\":\"COMPLETED\"}";

    private long meetingId;
    private long taskId;

    @BeforeEach
    void seed() throws Exception {
        meetingId = createMeeting("Sheba", "Project Discussion", "2026-09-10", "Sheba", "Rahul");
        taskId = addTask("Sheba", meetingId, "Prepare presentation", "Rahul");
        addTask("Sheba", meetingId, "Design document", "Sheba");
    }

    @Test
    void assigneeCompletesAndTheCreatorSeesItReadOnly() throws Exception {
        mvc.perform(patchAs("rahul", STATUS, COMPLETED, taskId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.canChangeStatus").value(true));

        mvc.perform(getAs("Sheba", "/api/v1/meetings/{id}", meetingId))
                .andExpect(jsonPath("$.tasks[0].status").value("COMPLETED"))
                .andExpect(jsonPath("$.tasks[0].canChangeStatus").value(false))
                .andExpect(jsonPath("$.tasks[1].canChangeStatus").value(true));
    }

    @Test
    void othersIncludingTheCreatorAreRefused() throws Exception {
        for (String person : new String[] {"Sheba", "Stranger"}) {
            mvc.perform(patchAs(person, STATUS, COMPLETED, taskId))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.code").value("NOT_TASK_ASSIGNEE"));
        }
        assertStatusIsToDo();
    }

    @Test
    void refusesUnknownStatusValuesAndMissingTasks() throws Exception {
        for (String body : new String[] {"{}", "{\"status\":\"DONE\"}", "{\"status\":1}", "{\"status\":null}"}) {
            mvc.perform(patchAs("Rahul", STATUS, body, taskId))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        }
        mvc.perform(patchAs("Rahul", STATUS, COMPLETED, 999))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"));
        assertStatusIsToDo();
    }

    @Test
    void myTasksShowsOnlyOwnTasksOrderedByMeetingDate() throws Exception {
        long earlier = createMeeting("John", "Design Review", "2026-08-28", "John", "Rahul");
        addTask("John", earlier, "Update timeline", "Rahul");

        mvc.perform(getAs("Rahul", "/api/v1/me/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title")
                        .value(Matchers.contains("Update timeline", "Prepare presentation")))
                .andExpect(jsonPath("$[1].meetingTitle").value("Project Discussion"))
                .andExpect(jsonPath("$[1].meetingDate").value("2026-09-10"))
                .andExpect(jsonPath("$[1].canChangeStatus").value(true));
    }

    @Test
    void myTasksIsEmptyForAnUnknownNameAndNeedsAName() throws Exception {
        mvc.perform(getAs("Nobody", "/api/v1/me/tasks")).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/v1/me/tasks")).andExpect(jsonPath("$.code").value("PERSON_NAME_MISSING"));
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM person WHERE name_key = 'nobody'", Integer.class))
                .isZero();
    }

    private void assertStatusIsToDo() {
        assertThat(jdbc.queryForObject("SELECT status FROM task WHERE id = ?", String.class, taskId))
                .isEqualTo("TO_DO");
    }
}
