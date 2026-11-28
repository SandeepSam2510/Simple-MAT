package com.mat.common.name;

import com.mat.common.error.ApiException;
import java.text.Normalizer;
import java.util.Locale;

/** Names match ignoring capitalization and surrounding spaces; accents stay significant. */
public final class NameNormalizer {

    public static final int MAX_LENGTH = 60;

    private NameNormalizer() {
    }

    public static PersonName normalize(String raw, String field) {
        String display = raw == null ? "" : Normalizer.normalize(raw, Normalizer.Form.NFC).strip();
        String key = display.toLowerCase(Locale.ROOT);
        if (display.isEmpty()) {
            throw ApiException.invalidField(field, "A name is required");
        }
        // Lower-casing can lengthen a few characters, so both forms must fit.
        if (display.length() > MAX_LENGTH || key.length() > MAX_LENGTH) {
            throw ApiException.invalidField(field, "A name can be at most " + MAX_LENGTH + " characters");
        }
        if (display.chars().anyMatch(Character::isISOControl)) {
            throw ApiException.invalidField(field, "A name cannot contain control characters");
        }
        return new PersonName(display, key);
    }
}
