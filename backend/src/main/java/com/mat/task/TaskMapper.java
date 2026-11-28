package com.mat.task;

import com.mat.common.web.CurrentPerson;
import com.mat.task.dto.MyTaskResponse;
import com.mat.task.dto.TaskResponse;

final class TaskMapper {

    private TaskMapper() {
    }

    static TaskResponse toResponse(Task task, CurrentPerson current) {
        return new TaskResponse(task.getId(), task.getMeeting().getId(), task.getTitle(),
                task.getAssignee().getName(), task.getStatus(), task.isAssignedTo(current.key()));
    }

    /** Only used for the current person's own tasks, so status can always be changed. */
    static MyTaskResponse toMyTask(Task task) {
        return new MyTaskResponse(task.getId(), task.getMeeting().getId(), task.getTitle(),
                task.getAssignee().getName(), task.getStatus(), true,
                task.getMeeting().getTitle(), task.getMeeting().getDate());
    }
}
