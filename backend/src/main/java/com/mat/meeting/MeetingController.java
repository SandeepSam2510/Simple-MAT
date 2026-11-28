package com.mat.meeting;

import com.mat.common.web.CurrentPerson;
import com.mat.meeting.dto.CreateMeetingRequest;
import com.mat.meeting.dto.MeetingDetailResponse;
import com.mat.meeting.dto.MeetingSummaryResponse;
import com.mat.person.dto.PersonResponse;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Every meeting is visible to everyone. The CurrentPerson parameter is declared on each method
 * so that a name is always required.
 */
@RestController
@RequestMapping("/api/v1/meetings")
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    @GetMapping
    List<MeetingSummaryResponse> list(CurrentPerson current,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return meetingService.list(from, to);
    }

    @PostMapping
    ResponseEntity<MeetingDetailResponse> create(CurrentPerson current,
            @Valid @RequestBody CreateMeetingRequest request) {
        MeetingDetailResponse created = meetingService.create(request, current);
        return ResponseEntity.created(URI.create("/api/v1/meetings/" + created.id())).body(created);
    }

    @GetMapping("/{meetingId}")
    MeetingDetailResponse details(CurrentPerson current, @PathVariable Long meetingId) {
        return meetingService.details(meetingId, current);
    }

    @GetMapping("/{meetingId}/attendees")
    List<PersonResponse> attendees(CurrentPerson current, @PathVariable Long meetingId) {
        return meetingService.attendees(meetingId);
    }
}
