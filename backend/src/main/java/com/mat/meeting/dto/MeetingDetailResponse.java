package com.mat.meeting.dto;

import com.mat.person.dto.PersonResponse;
import com.mat.task.dto.TaskResponse;
import java.time.LocalDate;
import java.util.List;

public record MeetingDetailResponse(Long id, String title, LocalDate date, String createdBy,
        List<PersonResponse> attendees, List<TaskResponse> tasks, boolean canManageTasks) {
}
