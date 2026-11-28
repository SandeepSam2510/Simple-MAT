package com.mat.person.dto;

import jakarta.validation.constraints.NotBlank;

public record IdentifyPersonRequest(@NotBlank(message = "A name is required") String name) {
}
