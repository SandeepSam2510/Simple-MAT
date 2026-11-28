package com.mat.meeting;

import com.mat.common.web.CurrentPerson;
import com.mat.meeting.dto.MeetingDetailResponse;
import com.mat.meeting.dto.MeetingSummaryResponse;
import com.mat.person.dto.PersonResponse;
import com.mat.task.dto.TaskResponse;
import java.util.List;

final class MeetingMapper {

    private MeetingMapper() {
    }

    static MeetingSummaryResponse toSummary(Meeting meeting, long taskCount) {
        return new MeetingSummaryResponse(meeting.getId(), meeting.getTitle(), meeting.getDate(),
                meeting.getCreatedBy().getName(), taskCount);
    }

    static List<PersonResponse> toAttendees(Meeting meeting) {
        return meeting.getAttendees().stream()
                .map(attendee -> new PersonResponse(attendee.getPerson().getId(), attendee.getPerson().getName()))
                .toList();
    }

    static MeetingDetailResponse toDetail(Meeting meeting, List<TaskResponse> tasks, CurrentPerson current) {
        return new MeetingDetailResponse(meeting.getId(), meeting.getTitle(), meeting.getDate(),
                meeting.getCreatedBy().getName(), toAttendees(meeting), tasks,
                meeting.isCreatedBy(current.key()));
    }
}
