package com.mat.common.error;

import java.util.List;

/** A refused request, carrying a stable error code for the client. */
public class ApiException extends RuntimeException {

    private final transient ErrorCode code;
    private final transient List<FieldProblem> errors;

    public ApiException(ErrorCode code) {
        this(code, List.of());
    }

    private ApiException(ErrorCode code, List<FieldProblem> errors) {
        super(code.title());
        this.code = code;
        this.errors = errors;
    }

    public static ApiException invalidField(String field, String message) {
        return new ApiException(ErrorCode.VALIDATION_FAILED, List.of(new FieldProblem(field, message)));
    }

    public ErrorCode code() {
        return code;
    }

    public List<FieldProblem> errors() {
        return errors;
    }
}
