package com.mat.common.web;

/** The person named on this request: an identifier typed by the user, not proof of identity. */
public record CurrentPerson(String name, String key) {

    public static final String HEADER = "X-Person-Name";
}
