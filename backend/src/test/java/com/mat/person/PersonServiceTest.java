package com.mat.person;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.mat.common.error.ApiException;
import com.mat.person.dto.PersonResponse;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class PersonServiceTest {

    private final PersonRepository repository = mock(PersonRepository.class);
    private final PersonService service = new PersonService(repository);

    @Test
    void returnsTheStoredDisplayName() {
        when(repository.findByNameKey("rahul")).thenReturn(Optional.of(new Person("Rahul", "rahul")));

        PersonResponse response = service.identify("  RAHUL ");

        verify(repository).insertIfAbsent("RAHUL", "rahul");
        assertThat(response.name()).isEqualTo("Rahul");
    }

    @Test
    void refusesABlankName() {
        assertThatThrownBy(() -> service.identify("   ")).isInstanceOf(ApiException.class);
        verifyNoInteractions(repository);
    }
}
