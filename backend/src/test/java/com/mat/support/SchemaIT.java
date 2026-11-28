package com.mat.support;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessException;

/** The database itself refuses data that would break the rules. */
class SchemaIT extends ApiIntegrationTest {

    @Test
    void migrationApplies() {
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM flyway_schema_history WHERE success = 1", Integer.class)).isPositive();
    }

    @Test
    void nameKeyIsUniqueButAccentSensitive() {
        insertPerson(1, "jose");
        insertPerson(2, "josé");

        assertThatThrownBy(() -> insertPerson(3, "jose")).isInstanceOf(DataAccessException.class);
    }

    @Test
    void refusesDuplicateAttendeeOutsideAssigneeAndUnknownStatus() {
        insertPerson(1, "sheba");
        insertPerson(2, "john");
        jdbc.update("INSERT INTO meeting VALUES (1, 'M', '2026-09-10', 1, NOW(6))");
        jdbc.update("INSERT INTO meeting_attendee VALUES (1, 1, 0)");

        assertThatThrownBy(() -> jdbc.update("INSERT INTO meeting_attendee VALUES (1, 1, 1)"))
                .isInstanceOf(DataAccessException.class);
        assertThatThrownBy(() -> insertTask(2, "TO_DO")).isInstanceOf(DataAccessException.class);
        assertThatThrownBy(() -> insertTask(1, "DONE")).isInstanceOf(DataAccessException.class);
        insertTask(1, "TO_DO");
    }

    private void insertPerson(long id, String key) {
        jdbc.update("INSERT INTO person VALUES (?, ?, ?, NOW(6))", id, key, key);
    }

    private void insertTask(long assigneeId, String status) {
        jdbc.update("INSERT INTO task (meeting_id, assignee_id, title, status, created_at, updated_at) "
                + "VALUES (1, ?, 'T', ?, NOW(6), NOW(6))", assigneeId, status);
    }
}
