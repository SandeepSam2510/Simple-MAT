package com.mat.meeting.dto;

import java.time.LocalDate;

public record MeetingSummaryResponse(Long id, String title, LocalDate date, String createdBy, long taskCount) {
}
