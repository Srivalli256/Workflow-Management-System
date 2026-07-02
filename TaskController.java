package com.example.demo.controller;

import com.example.demo.model.Task;
import com.example.demo.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "*") // Fixes Network/CORS Error
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    @Autowired
    private TaskRepository taskRepository;

    @GetMapping
    public List<Task> getAll() { return taskRepository.findAll(); }

    @PostMapping
    public Task create(@RequestBody Task task) { return taskRepository.save(task); }

    @PutMapping("/{id}/status")
    public Task update(@PathVariable Long id, @RequestParam String status, @RequestParam String notes) {
        Task task = taskRepository.findById(id).orElseThrow();
        task.setStatus(status);
        task.setHistory(task.getHistory() + " | " + notes); // Appending to History
        return taskRepository.save(task);
    }
}