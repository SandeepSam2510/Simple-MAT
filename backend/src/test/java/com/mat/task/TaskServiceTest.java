package com.mat.task;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.mat.common.error.ApiException;
import com.mat.common.error.ErrorCode;
import com.mat.common.web.CurrentPerson;
import com.mat.meeting.Meeting;
import com.mat.meeting.MeetingService;
import com.mat.person.Person;
import com.mat.task.dto.CreateTaskRequest;
import com.mat.task.dto.TaskResponse;
import com.mat.task.dto.UpdateTaskRequest;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class TaskServiceTest {

    private static final CurrentPerson SHEBA = new CurrentPerson("Sheba", "sheba");
    private static final CurrentPerson RAHUL = new CurrentPerson("Rahul", "rahul");

    private final TaskRepository repository = mock(TaskRepository.class);
    private final MeetingService meetings = mock(MeetingService.class);
    private final TaskService service = new TaskService(repository, meetings);

    private final Person sheba = person(1L, "Sheba");
    private final Person rahul = person(2L, "Rahul");
    private final Meeting meeting = new Meeting("Project Discussion", LocalDate.of(2026, 9, 10), sheba);
    private Task task;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(meeting, "id", 10L);
        meeting.addAttendee(sheba);
        meeting.addAttendee(rahul);
        task = new Task(meeting, rahul, "Prepare presentation");
        when(meetings.requireMeeting(10L)).thenReturn(meeting);
        when(repository.findForUpdate(5L)).thenReturn(Optional.of(task));
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void creatorAddsATaskThatStartsAsToDoInThatMeeting() {
        TaskResponse added = service.add(10L, new CreateTaskRequest("Design document", " rahul "), SHEBA);

        assertThat(added.status()).isEqualTo(TaskStatus.TO_DO);
        assertThat(added.meetingId()).isEqualTo(10L);
        assertThat(added.assigneeName()).isEqualTo("Rahul");
        assertThat(added.canChangeStatus()).isFalse();
    }

    @Test
    void assigneeMustAttendTheMeeting() {
        assertRefused(() -> service.add(10L, new CreateTaskRequest("x", "John"), SHEBA),
                ErrorCode.ASSIGNEE_NOT_ATTENDEE);
        assertRefused(() -> service.update(10L, 5L, new UpdateTaskRequest("x", "John"), SHEBA),
                ErrorCode.ASSIGNEE_NOT_ATTENDEE);
        verify(repository, never()).save(any());
        assertThat(task.getTitle()).isEqualTo("Prepare presentation");
    }

    @Test
    void onlyTheCreatorAddsEditsOrDeletes() {
        assertRefused(() -> service.add(10L, new CreateTaskRequest("x", "Rahul"), RAHUL),
                ErrorCode.NOT_MEETING_CREATOR);
        assertRefused(() -> service.update(10L, 5L, new UpdateTaskRequest("x", "Rahul"), RAHUL),
                ErrorCode.NOT_MEETING_CREATOR);
        assertRefused(() -> service.delete(10L, 5L, RAHUL), ErrorCode.NOT_MEETING_CREATOR);
        verify(repository, never()).delete(any());
    }

    @Test
    void editingKeepsTheStatus() {
        task.changeStatus(TaskStatus.IN_PROGRESS);

        TaskResponse updated = service.update(10L, 5L, new UpdateTaskRequest("New title", "Sheba"), SHEBA);

        assertThat(updated.status()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(updated.title()).isEqualTo("New title");
        assertThat(updated.assigneeName()).isEqualTo("Sheba");
    }

    @Test
    void creatorDeletesATaskOfThatMeetingOnly() {
        service.delete(10L, 5L, SHEBA);
        verify(repository).delete(task);

        Meeting other = new Meeting("Other", LocalDate.of(2026, 9, 11), sheba);
        ReflectionTestUtils.setField(other, "id", 11L);
        when(meetings.requireMeeting(11L)).thenReturn(other);
        assertRefused(() -> service.delete(11L, 5L, SHEBA), ErrorCode.TASK_NOT_FOUND);
    }

    @Test
    void assigneeMovesBetweenAnyStatuses() {
        assertThat(service.changeStatus(5L, TaskStatus.COMPLETED, RAHUL).status()).isEqualTo(TaskStatus.COMPLETED);
        assertThat(service.changeStatus(5L, TaskStatus.TO_DO, RAHUL).status()).isEqualTo(TaskStatus.TO_DO);
        // Setting the current status again succeeds.
        assertThat(service.changeStatus(5L, TaskStatus.TO_DO, RAHUL).status()).isEqualTo(TaskStatus.TO_DO);
    }

    @Test
    void nobodyElseChangesStatusNotEvenTheCreator() {
        assertRefused(() -> service.changeStatus(5L, TaskStatus.COMPLETED, SHEBA), ErrorCode.NOT_TASK_ASSIGNEE);
        assertThat(task.getStatus()).isEqualTo(TaskStatus.TO_DO);
    }

    @Test
    void missingTaskIsReported() {
        assertRefused(() -> service.changeStatus(99L, TaskStatus.COMPLETED, RAHUL), ErrorCode.TASK_NOT_FOUND);
    }

    private static Person person(Long id, String name) {
        Person person = new Person(name, name.toLowerCase());
        ReflectionTestUtils.setField(person, "id", id);
        return person;
    }

    private static void assertRefused(Runnable action, ErrorCode code) {
        assertThatThrownBy(action::run)
                .isInstanceOfSatisfying(ApiException.class, ex -> assertThat(ex.code()).isEqualTo(code));
    }
}
