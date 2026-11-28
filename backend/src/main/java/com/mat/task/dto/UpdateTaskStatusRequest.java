package com.mat.task.dto;

import com.mat.task.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateTaskStatusRequest(@NotNull(message = "A status is required") TaskStatus status) {
}
