package com.mat.person;

import com.mat.person.dto.IdentifyPersonRequest;
import com.mat.person.dto.PersonResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/people")
public class PersonController {

    private final PersonService personService;

    public PersonController(PersonService personService) {
        this.personService = personService;
    }

    @PostMapping
    PersonResponse identify(@Valid @RequestBody IdentifyPersonRequest request) {
        return personService.identify(request.name());
    }
}
