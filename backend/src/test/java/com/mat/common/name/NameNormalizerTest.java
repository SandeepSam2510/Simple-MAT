package com.mat.common.name;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.mat.common.error.ApiException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class NameNormalizerTest {

    @Test
    void ignoresCaseAndSurroundingSpacesButKeepsDisplayForm() {
        PersonName name = NameNormalizer.normalize("  RaHul ", "name");

        assertThat(name.display()).isEqualTo("RaHul");
        assertThat(name.key()).isEqualTo("rahul");
    }

    @Test
    void keepsAccentedNamesDistinct() {
        assertThat(NameNormalizer.normalize("José", "name").key())
                .isNotEqualTo(NameNormalizer.normalize("Jose", "name").key());
    }

    @Test
    void treatsComposedAndDecomposedAccentsAsTheSameName() {
        assertThat(NameNormalizer.normalize("José", "name").key())
                .isEqualTo(NameNormalizer.normalize("José", "name").key());
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   ", "a\u0007b"})
    void refusesBlankAndControlCharacters(String raw) {
        assertThatThrownBy(() -> NameNormalizer.normalize(raw, "name")).isInstanceOf(ApiException.class);
    }

    @Test
    void limitsLengthToSixtyAfterTrimming() {
        assertThat(NameNormalizer.normalize(" " + "a".repeat(60) + " ", "name").display()).hasSize(60);
        assertThatThrownBy(() -> NameNormalizer.normalize("a".repeat(61), "name"))
                .isInstanceOf(ApiException.class);
    }
}
