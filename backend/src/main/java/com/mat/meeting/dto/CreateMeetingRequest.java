package com.mat.meeting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record CreateMeetingRequest(
        @NotBlank(message = "A title is required")
        @Size(max = 150, message = "A title can be at most 150 characters")
        String title,
        @NotNull(message = "A date is required")
        LocalDate date,
        @Size(max = 50, message = "At most 50 attendees")
        List<String> attendees) {

    public CreateMeetingRequest {
        title = title == null ? null : title.strip();
    }
}
