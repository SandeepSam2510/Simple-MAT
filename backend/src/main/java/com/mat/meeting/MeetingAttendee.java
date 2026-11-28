package com.mat.meeting;

import com.mat.person.Person;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;

@Entity
@Table(name = "meeting_attendee")
public class MeetingAttendee {

    @EmbeddedId
    private MeetingAttendeeId id;

    @MapsId("meetingId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    @MapsId("personId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "person_id", nullable = false)
    private Person person;

    @Column(name = "position", nullable = false)
    private int position;

    protected MeetingAttendee() {
    }

    MeetingAttendee(Meeting meeting, Person person, int position) {
        this.id = new MeetingAttendeeId(null, person.getId());
        this.meeting = meeting;
        this.person = person;
        this.position = position;
    }

    public Person getPerson() {
        return person;
    }
}
