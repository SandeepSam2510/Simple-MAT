package com.mat.task;

import com.mat.meeting.Meeting;
import com.mat.person.Person;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "task")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "meeting_id", nullable = false, updatable = false)
    private Meeting meeting;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assignee_id", nullable = false)
    private Person assignee;

    @Column(nullable = false, length = 200)
    private String title;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 20)
    private TaskStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Task() {
    }

    /** A new task is always To Do. */
    public Task(Meeting meeting, Person assignee, String title) {
        this.meeting = meeting;
        this.assignee = assignee;
        this.title = title;
        this.status = TaskStatus.TO_DO;
        this.createdAt = Instant.now();
        this.updatedAt = createdAt;
    }

    public void edit(String newTitle, Person newAssignee) {
        if (!title.equals(newTitle) || !assignee.getId().equals(newAssignee.getId())) {
            title = newTitle;
            assignee = newAssignee;
            updatedAt = Instant.now();
        }
    }

    public void changeStatus(TaskStatus newStatus) {
        if (status != newStatus) {
            status = newStatus;
            updatedAt = Instant.now();
        }
    }

    public boolean isAssignedTo(String nameKey) {
        return assignee.getNameKey().equals(nameKey);
    }

    public Long getId() {
        return id;
    }

    public Meeting getMeeting() {
        return meeting;
    }

    public Person getAssignee() {
        return assignee;
    }

    public String getTitle() {
        return title;
    }

    public TaskStatus getStatus() {
        return status;
    }
}
