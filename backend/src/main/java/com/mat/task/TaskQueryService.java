package com.mat.task;

import com.mat.common.web.CurrentPerson;
import com.mat.task.dto.MyTaskResponse;
import com.mat.task.dto.TaskResponse;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Task reads. Kept apart from TaskService so that MeetingService can use it without a cycle. */
@Service
@Transactional(readOnly = true)
public class TaskQueryService {

    private final TaskRepository tasks;

    public TaskQueryService(TaskRepository tasks) {
        this.tasks = tasks;
    }

    public List<TaskResponse> tasksOfMeeting(Long meetingId, CurrentPerson current) {
        return tasks.findByMeeting(meetingId).stream()
                .map(task -> TaskMapper.toResponse(task, current))
                .toList();
    }

    /** Task counts for many meetings in one query. Meetings without tasks are absent. */
    public Map<Long, Long> countByMeeting(Collection<Long> meetingIds) {
        if (meetingIds.isEmpty()) {
            return Map.of();
        }
        return tasks.countByMeetings(meetingIds).stream()
                .collect(Collectors.toMap(TaskRepository.MeetingTaskCount::getMeetingId,
                        TaskRepository.MeetingTaskCount::getTaskCount));
    }

    public List<MyTaskResponse> myTasks(CurrentPerson current) {
        return tasks.findByAssigneeKey(current.key()).stream()
                .map(TaskMapper::toMyTask)
                .toList();
    }
}
