package com.mat.task;

import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskRepository extends JpaRepository<Task, Long> {

    interface MeetingTaskCount {
        Long getMeetingId();

        long getTaskCount();
    }

    @Query("select t from Task t join fetch t.assignee where t.meeting.id = :meetingId order by t.createdAt, t.id")
    List<Task> findByMeeting(@Param("meetingId") Long meetingId);

    @Query("select t.meeting.id as meetingId, count(t) as taskCount from Task t "
            + "where t.meeting.id in :meetingIds group by t.meeting.id")
    List<MeetingTaskCount> countByMeetings(@Param("meetingIds") Collection<Long> meetingIds);

    @Query("select t from Task t join fetch t.assignee a join fetch t.meeting m "
            + "where a.nameKey = :nameKey order by m.date, t.createdAt, t.id")
    List<Task> findByAssigneeKey(@Param("nameKey") String nameKey);

    /** Row lock so that a reassignment and a status change cannot overwrite each other. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Task t where t.id = :id")
    Optional<Task> findForUpdate(@Param("id") Long id);
}
