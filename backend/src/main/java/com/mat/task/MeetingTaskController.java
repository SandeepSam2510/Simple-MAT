package com.mat.task;

import com.mat.common.web.CurrentPerson;
import com.mat.task.dto.CreateTaskRequest;
import com.mat.task.dto.TaskResponse;
import com.mat.task.dto.UpdateTaskRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/meetings/{meetingId}/tasks")
public class MeetingTaskController {

    private final TaskService taskService;

    public MeetingTaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TaskResponse add(CurrentPerson current, @PathVariable Long meetingId,
            @Valid @RequestBody CreateTaskRequest request) {
        return taskService.add(meetingId, request, current);
    }

    @PutMapping("/{taskId}")
    TaskResponse update(CurrentPerson current, @PathVariable Long meetingId, @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskRequest request) {
        return taskService.update(meetingId, taskId, request, current);
    }

    @DeleteMapping("/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(CurrentPerson current, @PathVariable Long meetingId, @PathVariable Long taskId) {
        taskService.delete(meetingId, taskId, current);
    }
}
