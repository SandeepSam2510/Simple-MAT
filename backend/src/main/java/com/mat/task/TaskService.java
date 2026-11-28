package com.mat.task;

import com.mat.common.error.ApiException;
import com.mat.common.error.ErrorCode;
import com.mat.common.name.NameNormalizer;
import com.mat.common.web.CurrentPerson;
import com.mat.meeting.Meeting;
import com.mat.meeting.MeetingService;
import com.mat.person.Person;
import com.mat.task.dto.CreateTaskRequest;
import com.mat.task.dto.TaskResponse;
import com.mat.task.dto.UpdateTaskRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Task writes and the rules about who may make them. */
@Service
@Transactional
public class TaskService {

    private final TaskRepository tasks;
    private final MeetingService meetingService;

    public TaskService(TaskRepository tasks, MeetingService meetingService) {
        this.tasks = tasks;
        this.meetingService = meetingService;
    }

    public TaskResponse add(Long meetingId, CreateTaskRequest request, CurrentPerson current) {
        Meeting meeting = requireManagedMeeting(meetingId, current);
        Person assignee = requireAttendee(meeting, request.assigneeName());
        Task task = tasks.save(new Task(meeting, assignee, request.title()));
        return TaskMapper.toResponse(task, current);
    }

    public TaskResponse update(Long meetingId, Long taskId, UpdateTaskRequest request, CurrentPerson current) {
        Meeting meeting = requireManagedMeeting(meetingId, current);
        Task task = requireTaskOfMeeting(meetingId, taskId);
        task.edit(request.title(), requireAttendee(meeting, request.assigneeName()));
        return TaskMapper.toResponse(task, current);
    }

    public void delete(Long meetingId, Long taskId, CurrentPerson current) {
        requireManagedMeeting(meetingId, current);
        tasks.delete(requireTaskOfMeeting(meetingId, taskId));
    }

    /** Only the assignee may change status; the meeting creator has no exception. */
    public TaskResponse changeStatus(Long taskId, TaskStatus status, CurrentPerson current) {
        Task task = requireTask(taskId);
        if (!task.isAssignedTo(current.key())) {
            throw new ApiException(ErrorCode.NOT_TASK_ASSIGNEE);
        }
        task.changeStatus(status);
        return TaskMapper.toResponse(task, current);
    }

    private Meeting requireManagedMeeting(Long meetingId, CurrentPerson current) {
        Meeting meeting = meetingService.requireMeeting(meetingId);
        if (!meeting.isCreatedBy(current.key())) {
            throw new ApiException(ErrorCode.NOT_MEETING_CREATOR);
        }
        return meeting;
    }

    private static Person requireAttendee(Meeting meeting, String assigneeName) {
        String key = NameNormalizer.normalize(assigneeName, "assigneeName").key();
        return meeting.findAttendee(key)
                .orElseThrow(() -> new ApiException(ErrorCode.ASSIGNEE_NOT_ATTENDEE));
    }

    private Task requireTask(Long taskId) {
        return tasks.findForUpdate(taskId).orElseThrow(() -> new ApiException(ErrorCode.TASK_NOT_FOUND));
    }

    private Task requireTaskOfMeeting(Long meetingId, Long taskId) {
        Task task = requireTask(taskId);
        if (!task.getMeeting().getId().equals(meetingId)) {
            throw new ApiException(ErrorCode.TASK_NOT_FOUND);
        }
        return task;
    }
}
