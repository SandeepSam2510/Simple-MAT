package com.mat.meeting;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {

    @Query("select m from Meeting m join fetch m.createdBy "
            + "where m.date between :from and :to order by m.date, m.createdAt, m.id")
    List<Meeting> findInRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("select m from Meeting m join fetch m.createdBy order by m.date desc, m.createdAt desc, m.id desc")
    List<Meeting> findAllNewestFirst();

    @Query("select m from Meeting m join fetch m.createdBy "
            + "left join fetch m.attendees a left join fetch a.person where m.id = :id")
    Optional<Meeting> findWithAttendees(@Param("id") Long id);
}
