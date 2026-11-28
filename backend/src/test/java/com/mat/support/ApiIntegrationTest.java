package com.mat.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Runs against the MySQL test schema. Every test starts with empty tables. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class ApiIntegrationTest {

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected JdbcTemplate jdbc;

    @BeforeEach
    void cleanDatabase() {
        jdbc.update("DELETE FROM task");
        jdbc.update("DELETE FROM meeting_attendee");
        jdbc.update("DELETE FROM meeting");
        jdbc.update("DELETE FROM person");
    }

    protected static MockHttpServletRequestBuilder as(String person, MockHttpServletRequestBuilder request) {
        String encoded = URLEncoder.encode(person, StandardCharsets.UTF_8).replace("+", "%20");
        return request.header("X-Person-Name", encoded);
    }

    protected static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    protected static MockHttpServletRequestBuilder getAs(String person, String url, Object... vars) {
        return as(person, get(url, vars));
    }

    protected static MockHttpServletRequestBuilder postAs(String person, String url, String body, Object... vars) {
        return as(person, json(post(url, vars), body));
    }

    protected static MockHttpServletRequestBuilder putAs(String person, String url, String body, Object... vars) {
        return as(person, json(put(url, vars), body));
    }

    protected static MockHttpServletRequestBuilder patchAs(String person, String url, String body,
            Object... vars) {
        return as(person, json(patch(url, vars), body));
    }

    protected static MockHttpServletRequestBuilder deleteAs(String person, String url, Object... vars) {
        return as(person, delete(url, vars));
    }

    protected long createMeeting(String creator, String title, String date, String... attendees) throws Exception {
        String names = attendees.length == 0 ? "" : "\"" + String.join("\",\"", attendees) + "\"";
        String body = "{\"title\":\"%s\",\"date\":\"%s\",\"attendees\":[%s]}".formatted(title, date, names);
        return idOf(postAs(creator, "/api/v1/meetings", body));
    }

    protected long addTask(String creator, long meetingId, String title, String assignee) throws Exception {
        String body = "{\"title\":\"%s\",\"assigneeName\":\"%s\"}".formatted(title, assignee);
        return idOf(postAs(creator, "/api/v1/meetings/{id}/tasks", body, meetingId));
    }

    private long idOf(MockHttpServletRequestBuilder request) throws Exception {
        String response = mvc.perform(request).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return ((Number) JsonPath.read(response, "$.id")).longValue();
    }
}
