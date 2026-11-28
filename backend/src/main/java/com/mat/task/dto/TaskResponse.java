package com.mat.task.dto;

import com.mat.task.TaskStatus;

public record TaskResponse(Long id, Long meetingId, String title, String assigneeName, TaskStatus status,
        boolean canChangeStatus) {
}
