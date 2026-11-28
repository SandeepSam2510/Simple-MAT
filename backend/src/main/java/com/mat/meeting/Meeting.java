package com.mat.meeting;

import com.mat.person.Person;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "meeting")
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(name = "meeting_date", nullable = false)
    private LocalDate date;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by_id", nullable = false)
    private Person createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "meeting", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<MeetingAttendee> attendees = new ArrayList<>();

    protected Meeting() {
    }

    public Meeting(String title, LocalDate date, Person createdBy) {
        this.title = title;
        this.date = date;
        this.createdBy = createdBy;
        this.createdAt = Instant.now();
    }

    public void addAttendee(Person person) {
        attendees.add(new MeetingAttendee(this, person, attendees.size()));
    }

    public Optional<Person> findAttendee(String nameKey) {
        return attendees.stream()
                .map(MeetingAttendee::getPerson)
                .filter(person -> person.getNameKey().equals(nameKey))
                .findFirst();
    }

    public boolean isCreatedBy(String nameKey) {
        return createdBy.getNameKey().equals(nameKey);
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public LocalDate getDate() {
        return date;
    }

    public Person getCreatedBy() {
        return createdBy;
    }

    public List<MeetingAttendee> getAttendees() {
        return attendees;
    }
}
