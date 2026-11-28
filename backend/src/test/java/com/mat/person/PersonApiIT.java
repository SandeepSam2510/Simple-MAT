package com.mat.person;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mat.support.ApiIntegrationTest;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class PersonApiIT extends ApiIntegrationTest {

    @Test
    void reusesAPersonRegardlessOfCaseAndSpaces() throws Exception {
        mvc.perform(json(post("/api/v1/people"), "{\"name\":\"Rahul\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Rahul"));
        mvc.perform(json(post("/api/v1/people"), "{\"name\":\"  rAHUL \"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Rahul"));

        assertThat(countPeople()).isEqualTo(1);
    }

    @Test
    void refusesInvalidNamesAndBodies() throws Exception {
        for (String body : List.of("{\"name\":\"   \"}", "{}", "{\"name\":\"" + "a".repeat(61) + "\"}", "{oops")) {
            mvc.perform(json(post("/api/v1/people"), body))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        }
        assertThat(countPeople()).isZero();
    }

    @Test
    void simultaneousFirstUseCreatesOnePerson() throws Exception {
        try (var pool = Executors.newFixedThreadPool(8)) {
            var calls = IntStream.range(0, 16)
                    .mapToObj(i -> pool.submit(() -> mvc.perform(json(post("/api/v1/people"), "{\"name\":\"New\"}"))
                            .andReturn().getResponse().getStatus()))
                    .toList();
            for (var call : calls) {
                assertThat(call.get()).isEqualTo(200);
            }
        }
        assertThat(countPeople()).isEqualTo(1);
    }

    private int countPeople() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM person", Integer.class);
    }
}
