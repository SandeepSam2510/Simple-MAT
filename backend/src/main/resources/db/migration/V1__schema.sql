CREATE TABLE person (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    name       VARCHAR(60)  NOT NULL,
    name_key   VARCHAR(60)  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_person_name_key UNIQUE (name_key)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE meeting (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    title         VARCHAR(150) NOT NULL,
    meeting_date  DATE         NOT NULL,
    created_by_id BIGINT       NOT NULL,
    created_at    TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    KEY ix_meeting_date (meeting_date),
    CONSTRAINT fk_meeting_creator FOREIGN KEY (created_by_id) REFERENCES person (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE meeting_attendee (
    meeting_id BIGINT NOT NULL,
    person_id  BIGINT NOT NULL,
    position   INT    NOT NULL,
    PRIMARY KEY (meeting_id, person_id),
    KEY ix_attendee_person (person_id),
    CONSTRAINT fk_attendee_meeting FOREIGN KEY (meeting_id) REFERENCES meeting (id) ON DELETE CASCADE,
    CONSTRAINT fk_attendee_person FOREIGN KEY (person_id) REFERENCES person (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE task (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    meeting_id  BIGINT       NOT NULL,
    assignee_id BIGINT       NOT NULL,
    title       VARCHAR(200) NOT NULL,
    status      VARCHAR(20)  NOT NULL,
    created_at  TIMESTAMP(6) NOT NULL,
    updated_at  TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    KEY ix_task_meeting_assignee (meeting_id, assignee_id),
    KEY ix_task_assignee (assignee_id),
    CONSTRAINT fk_task_meeting FOREIGN KEY (meeting_id) REFERENCES meeting (id),
    -- The assignee must be an attendee of the same meeting.
    CONSTRAINT fk_task_attendee FOREIGN KEY (meeting_id, assignee_id)
        REFERENCES meeting_attendee (meeting_id, person_id),
    CONSTRAINT ck_task_status CHECK (status IN ('TO_DO', 'IN_PROGRESS', 'COMPLETED'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
