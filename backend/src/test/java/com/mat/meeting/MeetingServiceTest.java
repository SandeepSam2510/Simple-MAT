package com.mat.meeting;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.mat.common.error.ApiException;
import com.mat.common.name.PersonName;
import com.mat.common.web.CurrentPerson;
import com.mat.meeting.dto.CreateMeetingRequest;
import com.mat.meeting.dto.MeetingDetailResponse;
import com.mat.person.Person;
import com.mat.person.PersonService;
import com.mat.person.dto.PersonResponse;
import com.mat.task.TaskQueryService;
import java.time.LocalDate;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class MeetingServiceTest {

    private static final CurrentPerson SHEBA = new CurrentPerson("Sheba", "sheba");
    private static final LocalDate DATE = LocalDate.of(2026, 9, 10);

    private final MeetingRepository repository = mock(MeetingRepository.class);
    private final PersonService people = mock(PersonService.class);
    private final TaskQueryService tasks = mock(TaskQueryService.class);
    private final MeetingService service = new MeetingService(repository, people, tasks);

    @BeforeEach
    void resolveNames() {
        when(people.resolveAll(any())).thenAnswer(invocation -> {
            Collection<PersonName> names = invocation.getArgument(0);
            Map<String, Person> result = new LinkedHashMap<>();
            names.forEach(n -> result.putIfAbsent(n.key(), new Person(n.display(), n.key())));
            return result;
        });
    }

    @Test
    void creatorIsTheCurrentPerson() {
        MeetingDetailResponse created =
                service.create(new CreateMeetingRequest("Project Discussion", DATE, List.of("Rahul")), SHEBA);

        assertThat(created.createdBy()).isEqualTo("Sheba");
        assertThat(created.canManageTasks()).isTrue();
        // The creator removed themself from the attendees, which is allowed.
        assertThat(created.attendees()).extracting(PersonResponse::name).containsExactly("Rahul");
    }

    @Test
    void anAttendeeAppearsOnceInTheOrderAdded() {
        MeetingDetailResponse created = service.create(
                new CreateMeetingRequest("T", DATE, List.of("Sheba", "Rahul", " rahul ", "John")), SHEBA);

        assertThat(created.attendees()).extracting(PersonResponse::name).containsExactly("Sheba", "Rahul", "John");
    }

    @Test
    void addsTheCreatorWhenNoAttendeesAreSent() {
        assertThat(service.create(new CreateMeetingRequest("T", DATE, List.of()), SHEBA).attendees())
                .extracting(PersonResponse::name).containsExactly("Sheba");
        assertThat(service.create(new CreateMeetingRequest("T", DATE, null), SHEBA).attendees())
                .extracting(PersonResponse::name).containsExactly("Sheba");
    }

    @Test
    void refusesYearsOutsideTheSupportedRange() {
        CreateMeetingRequest request = new CreateMeetingRequest("T", LocalDate.of(1899, 12, 31), null);

        assertThatThrownBy(() -> service.create(request, SHEBA)).isInstanceOf(ApiException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void onlyTheCreatorCanManageTasks() {
        Meeting meeting = new Meeting("T", DATE, new Person("Sheba", "sheba"));
        when(repository.findWithAttendees(1L)).thenReturn(Optional.of(meeting));
        when(tasks.tasksOfMeeting(any(), any())).thenReturn(List.of());

        assertThat(service.details(1L, SHEBA).canManageTasks()).isTrue();
        assertThat(service.details(1L, new CurrentPerson("Rahul", "rahul")).canManageTasks()).isFalse();
    }
}
