package com.mat.meeting;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;

@Embeddable
public record MeetingAttendeeId(
        @Column(name = "meeting_id") Long meetingId,
        @Column(name = "person_id") Long personId) implements Serializable {
}
