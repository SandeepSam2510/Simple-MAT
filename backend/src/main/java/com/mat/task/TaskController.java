package com.mat.task;

import com.mat.common.web.CurrentPerson;
import com.mat.task.dto.TaskResponse;
import com.mat.task.dto.UpdateTaskStatusRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PatchMapping("/{taskId}/status")
    TaskResponse changeStatus(CurrentPerson current, @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusRequest request) {
        return taskService.changeStatus(taskId, request.status(), current);
    }
}
