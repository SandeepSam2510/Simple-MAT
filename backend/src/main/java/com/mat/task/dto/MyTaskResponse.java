package com.mat.task.dto;

import com.mat.task.TaskStatus;
import java.time.LocalDate;

public record MyTaskResponse(Long id, Long meetingId, String title, String assigneeName, TaskStatus status,
        boolean canChangeStatus, String meetingTitle, LocalDate meetingDate) {
}
