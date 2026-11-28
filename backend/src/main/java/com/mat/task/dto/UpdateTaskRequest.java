package com.mat.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** No status field: editing never changes status. */
public record UpdateTaskRequest(
        @NotBlank(message = "A title is required")
        @Size(max = 200, message = "A title can be at most 200 characters")
        String title,
        @NotBlank(message = "An assignee is required")
        String assigneeName) {

    public UpdateTaskRequest {
        title = title == null ? null : title.strip();
    }
}
