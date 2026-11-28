package com.mat.person;

import com.mat.common.name.NameNormalizer;
import com.mat.common.name.PersonName;
import com.mat.person.dto.PersonResponse;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PersonService {

    private final PersonRepository people;

    public PersonService(PersonRepository people) {
        this.people = people;
    }

    @Transactional
    public PersonResponse identify(String rawName) {
        Person person = resolveOrCreate(NameNormalizer.normalize(rawName, "name"));
        return new PersonResponse(person.getId(), person.getName());
    }

    /** Returns the stored person; the first display form of a name is kept. */
    @Transactional
    public Person resolveOrCreate(PersonName name) {
        people.insertIfAbsent(name.display(), name.key());
        return people.findByNameKey(name.key())
                .orElseThrow(() -> new IllegalStateException("Person was not stored"));
    }

    /** Resolves several names, keyed by name key. Writes in key order to avoid deadlocks. */
    @Transactional
    public Map<String, Person> resolveAll(Collection<PersonName> names) {
        Map<String, Person> byKey = new LinkedHashMap<>();
        names.stream()
                .sorted(Comparator.comparing(PersonName::key))
                .forEach(name -> byKey.computeIfAbsent(name.key(), key -> resolveOrCreate(name)));
        return byKey;
    }
}
