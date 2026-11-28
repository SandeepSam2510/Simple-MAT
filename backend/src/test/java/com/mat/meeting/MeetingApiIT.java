package com.mat.meeting;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mat.support.ApiIntegrationTest;
import java.util.List;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;

class MeetingApiIT extends ApiIntegrationTest {

    @Test
    void createsAMeetingThatAnotherPersonCanSee() throws Exception {
        mvc.perform(postAs("Sheba", "/api/v1/meetings", """
                        {"title":" Project Discussion ","date":"2026-09-10",
                         "attendees":["Sheba","Rahul","John"],"createdBy":"Mallory"}"""))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", Matchers.startsWith("/api/v1/meetings/")))
                .andExpect(jsonPath("$.title").value("Project Discussion"))
                .andExpect(jsonPath("$.createdBy").value("Sheba"))
                .andExpect(jsonPath("$.canManageTasks").value(true))
                .andExpect(jsonPath("$.attendees[*].name").value(Matchers.contains("Sheba", "Rahul", "John")))
                .andExpect(jsonPath("$.tasks").isEmpty());

        mvc.perform(getAs("Rahul", "/api/v1/meetings?from=2026-08-30&to=2026-10-03"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Project Discussion"))
                .andExpect(jsonPath("$[0].date").value("2026-09-10"))
                .andExpect(jsonPath("$[0].taskCount").value(0));
    }

    @Test
    void detailsAndAttendeesAreVisibleToEveryone() throws Exception {
        long id = createMeeting("Sheba", "M", "2026-09-10", "Sheba", "Rahul");

        mvc.perform(getAs("Stranger", "/api/v1/meetings/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.canManageTasks").value(false));
        mvc.perform(getAs("Stranger", "/api/v1/meetings/{id}/attendees", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name").value(Matchers.contains("Sheba", "Rahul")));
    }

    @Test
    void supportsNonAsciiNames() throws Exception {
        long id = createMeeting("Zoë 王", "M", "2026-09-10");

        mvc.perform(getAs("zoë 王", "/api/v1/meetings/{id}", id))
                .andExpect(jsonPath("$.createdBy").value("Zoë 王"))
                .andExpect(jsonPath("$.canManageTasks").value(true));
    }

    @Test
    void rangeIsInclusiveAndOrderedByDate() throws Exception {
        createMeeting("Sheba", "Late", "2026-09-30");
        createMeeting("Sheba", "Early", "2026-09-01");
        createMeeting("Sheba", "Outside", "2026-10-01");

        mvc.perform(getAs("Sheba", "/api/v1/meetings?from=2026-09-01&to=2026-09-30"))
                .andExpect(jsonPath("$[*].title").value(Matchers.contains("Early", "Late")));
    }

    @Test
    void listsEveryMeetingNewestFirstWithTaskCounts() throws Exception {
        mvc.perform(getAs("Sheba", "/api/v1/meetings")).andExpect(jsonPath("$").isEmpty());

        long older = createMeeting("Sheba", "Older", "2026-08-28", "Sheba");
        createMeeting("John", "Newer", "2026-09-07");
        addTask("Sheba", older, "A", "Sheba");
        addTask("Sheba", older, "B", "Sheba");

        mvc.perform(getAs("Rahul", "/api/v1/meetings"))
                .andExpect(jsonPath("$[*].title").value(Matchers.contains("Newer", "Older")))
                .andExpect(jsonPath("$[*].taskCount").value(Matchers.contains(0, 2)));
    }

    @Test
    void refusesInvalidMeetings() throws Exception {
        List<String> bodies = List.of(
                "{\"date\":\"2026-09-10\"}",
                "{\"title\":\"  \",\"date\":\"2026-09-10\"}",
                "{\"title\":\"x\"}",
                "{\"title\":\"x\",\"date\":\"10 September 2026\"}",
                "{\"title\":\"x\",\"date\":\"2026-02-30\"}",
                "{\"title\":\"x\",\"date\":\"2101-01-01\"}",
                "{\"title\":\"" + "a".repeat(151) + "\",\"date\":\"2026-09-10\"}",
                "{\"title\":\"x\",\"date\":\"2026-09-10\",\"attendees\":[\" \"]}",
                "{\"title\":\"x\",\"date\":\"2026-09-10\",\"attendees\":[null]}",
                "{\"title\":\"x\",\"date\":\"2026-09-10\",\"attendees\":["
                        + "\"a\",".repeat(50) + "\"a\"]}");
        for (String body : bodies) {
            mvc.perform(postAs("Sheba", "/api/v1/meetings", body))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        }
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM meeting", Integer.class)).isZero();
    }

    @Test
    void refusesBadRanges() throws Exception {
        for (String query : List.of("from=2026-09-01", "to=2026-09-01", "from=2026-09-02&to=2026-09-01",
                "from=nope&to=2026-09-01")) {
            mvc.perform(getAs("Sheba", "/api/v1/meetings?" + query))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        }
    }

    @Test
    void requiresACurrentPerson() throws Exception {
        for (String url : List.of("/api/v1/meetings", "/api/v1/meetings/1", "/api/v1/meetings/1/attendees")) {
            mvc.perform(get(url))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("PERSON_NAME_MISSING"));
        }
        mvc.perform(get("/api/v1/meetings").header("X-Person-Name", "%20"))
                .andExpect(jsonPath("$.code").value("PERSON_NAME_MISSING"));
        mvc.perform(get("/api/v1/meetings").header("X-Person-Name", "%zz"))
                .andExpect(jsonPath("$.code").value("PERSON_NAME_MISSING"));
    }

    @Test
    void reportsUnknownAndMalformedIds() throws Exception {
        mvc.perform(getAs("Sheba", "/api/v1/meetings/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MEETING_NOT_FOUND"));
        mvc.perform(getAs("Sheba", "/api/v1/meetings/999/attendees"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MEETING_NOT_FOUND"));
        mvc.perform(getAs("Sheba", "/api/v1/meetings/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }
}
