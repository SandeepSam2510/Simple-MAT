package com.mat.task;

import com.mat.common.web.CurrentPerson;
import com.mat.task.dto.MyTaskResponse;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me/tasks")
public class MyTasksController {

    private final TaskQueryService taskQueryService;

    public MyTasksController(TaskQueryService taskQueryService) {
        this.taskQueryService = taskQueryService;
    }

    @GetMapping
    List<MyTaskResponse> myTasks(CurrentPerson current) {
        return taskQueryService.myTasks(current);
    }
}
