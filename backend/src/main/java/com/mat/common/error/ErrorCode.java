package com.mat.common.error;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Validation failed"),
    PERSON_NAME_MISSING(HttpStatus.BAD_REQUEST, "Current person is missing"),
    NOT_MEETING_CREATOR(HttpStatus.FORBIDDEN, "Only the meeting creator can manage tasks"),
    NOT_TASK_ASSIGNEE(HttpStatus.FORBIDDEN, "Only the assigned person can change the status"),
    MEETING_NOT_FOUND(HttpStatus.NOT_FOUND, "Meeting not found"),
    TASK_NOT_FOUND(HttpStatus.NOT_FOUND, "Task not found"),
    ASSIGNEE_NOT_ATTENDEE(HttpStatus.UNPROCESSABLE_CONTENT, "The assignee must attend the meeting"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error");

    private final HttpStatus status;
    private final String title;

    ErrorCode(HttpStatus status, String title) {
        this.status = status;
        this.title = title;
    }

    public HttpStatus status() {
        return status;
    }

    public String title() {
        return title;
    }
}
