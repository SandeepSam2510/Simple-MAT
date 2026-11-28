package com.mat.task;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum TaskStatus {
    TO_DO,
    IN_PROGRESS,
    COMPLETED;

    /** Accepts only the three names, never ordinal numbers. */
    @JsonCreator
    static TaskStatus fromJson(String value) {
        return TaskStatus.valueOf(value);
    }
}
