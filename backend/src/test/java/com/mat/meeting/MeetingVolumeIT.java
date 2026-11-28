package com.mat.meeting;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.mat.support.ApiIntegrationTest;
import jakarta.persistence.EntityManagerFactory;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;

/** SC-005: 1,000 meetings and 20 concurrent readers. */
@TestPropertySource(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class MeetingVolumeIT extends ApiIntegrationTest {

    private static final int MEETINGS = 1000;

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    @BeforeEach
    void seed() {
        jdbc.update("INSERT INTO person VALUES (1, 'Sheba', 'sheba', NOW(6))");
        LocalDate start = LocalDate.of(2026, 1, 1);
        List<Object[]> meetings = IntStream.rangeClosed(1, MEETINGS)
                .mapToObj(i -> new Object[] {i, "Meeting " + i, start.plusDays(i % 365)})
                .toList();
        jdbc.batchUpdate("INSERT INTO meeting VALUES (?, ?, ?, 1, NOW(6))", meetings);
        jdbc.update("INSERT INTO meeting_attendee SELECT id, 1, 0 FROM meeting");
        jdbc.update("INSERT INTO task (meeting_id, assignee_id, title, status, created_at, updated_at) "
                + "SELECT id, 1, 'Task', 'TO_DO', NOW(6), NOW(6) FROM meeting");
    }

    @Test
    void readsStayFastWithoutPerRowQueries() throws Exception {
        List<String> urls = List.of("/api/v1/meetings?from=2026-08-30&to=2026-10-03", "/api/v1/meetings",
                "/api/v1/meetings/500", "/api/v1/me/tasks");
        Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();

        for (String url : urls) {
            statistics.clear();
            mvc.perform(getAs("Sheba", url)).andExpect(status().isOk());
            assertThat(statistics.getPrepareStatementCount()).as(url).isLessThanOrEqualTo(2);
        }

        try (var pool = Executors.newFixedThreadPool(20)) {
            List<Future<Duration>> timings = new ArrayList<>();
            for (int user = 0; user < 20; user++) {
                String url = urls.get(user % 3);
                timings.add(pool.submit(() -> {
                    long started = System.nanoTime();
                    mvc.perform(getAs("Sheba", url)).andExpect(status().isOk());
                    return Duration.ofNanos(System.nanoTime() - started);
                }));
            }
            for (Future<Duration> timing : timings) {
                assertThat(timing.get()).isLessThan(Duration.ofSeconds(2));
            }
        }
    }
}
