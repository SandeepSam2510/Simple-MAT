package com.mat.meeting;

import com.mat.common.error.ApiException;
import com.mat.common.error.ErrorCode;
import com.mat.common.name.NameNormalizer;
import com.mat.common.name.PersonName;
import com.mat.common.web.CurrentPerson;
import com.mat.meeting.dto.CreateMeetingRequest;
import com.mat.meeting.dto.MeetingDetailResponse;
import com.mat.meeting.dto.MeetingSummaryResponse;
import com.mat.person.Person;
import com.mat.person.PersonService;
import com.mat.person.dto.PersonResponse;
import com.mat.task.TaskQueryService;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MeetingService {

    private static final int MIN_YEAR = 1900;
    private static final int MAX_YEAR = 2100;

    private final MeetingRepository meetings;
    private final PersonService personService;
    private final TaskQueryService taskQueryService;

    public MeetingService(MeetingRepository meetings, PersonService personService,
            TaskQueryService taskQueryService) {
        this.meetings = meetings;
        this.personService = personService;
        this.taskQueryService = taskQueryService;
    }

    /** The creator is always the current person, never a value from the request body. */
    @Transactional
    public MeetingDetailResponse create(CreateMeetingRequest request, CurrentPerson current) {
        if (request.date().getYear() < MIN_YEAR || request.date().getYear() > MAX_YEAR) {
            throw ApiException.invalidField("date", "The year must be between 1900 and 2100");
        }
        PersonName creatorName = new PersonName(current.name(), current.key());

        // One entry per person, in the order added.
        Map<String, PersonName> attendees = new LinkedHashMap<>();
        if (request.attendees() != null) {
            for (String raw : request.attendees()) {
                PersonName name = NameNormalizer.normalize(raw, "attendees");
                attendees.putIfAbsent(name.key(), name);
            }
        }
        if (attendees.isEmpty()) {
            attendees.put(creatorName.key(), creatorName);
        }

        List<PersonName> everyone = new ArrayList<>(attendees.values());
        everyone.add(creatorName);
        Map<String, Person> people = personService.resolveAll(everyone);

        Meeting meeting = new Meeting(request.title(), request.date(), people.get(creatorName.key()));
        attendees.keySet().forEach(key -> meeting.addAttendee(people.get(key)));
        meetings.save(meeting);

        return MeetingMapper.toDetail(meeting, List.of(), current);
    }

    /** With both dates: that range, oldest first. With neither: every meeting, newest first. */
    public List<MeetingSummaryResponse> list(LocalDate from, LocalDate to) {
        List<Meeting> found = from == null && to == null ? meetings.findAllNewestFirst() : inRange(from, to);
        Map<Long, Long> counts = taskQueryService.countByMeeting(found.stream().map(Meeting::getId).toList());
        return found.stream()
                .map(meeting -> MeetingMapper.toSummary(meeting, counts.getOrDefault(meeting.getId(), 0L)))
                .toList();
    }

    public MeetingDetailResponse details(Long meetingId, CurrentPerson current) {
        Meeting meeting = requireMeeting(meetingId);
        return MeetingMapper.toDetail(meeting, taskQueryService.tasksOfMeeting(meetingId, current), current);
    }

    public List<PersonResponse> attendees(Long meetingId) {
        return MeetingMapper.toAttendees(requireMeeting(meetingId));
    }

    /** For other services; entities never reach controllers. */
    public Meeting requireMeeting(Long meetingId) {
        return meetings.findWithAttendees(meetingId)
                .orElseThrow(() -> new ApiException(ErrorCode.MEETING_NOT_FOUND));
    }

    private List<Meeting> inRange(LocalDate from, LocalDate to) {
        if (from == null || to == null) {
            throw ApiException.invalidField(from == null ? "from" : "to", "Send both from and to, or neither");
        }
        if (from.isAfter(to)) {
            throw ApiException.invalidField("from", "from must not be after to");
        }
        // Calendar grids show a few days on either side of the allowed years.
        if (from.getYear() < MIN_YEAR - 1 || to.getYear() > MAX_YEAR + 1) {
            throw ApiException.invalidField("from", "The range is outside the supported years");
        }
        return meetings.findInRange(from, to);
    }
}
