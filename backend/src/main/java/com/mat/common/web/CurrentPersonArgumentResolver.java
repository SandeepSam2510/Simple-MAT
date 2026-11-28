package com.mat.common.web;

import com.mat.common.error.ApiException;
import com.mat.common.error.ErrorCode;
import com.mat.common.name.NameNormalizer;
import com.mat.common.name.PersonName;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import org.springframework.core.MethodParameter;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

/** Reads the percent-encoded X-Person-Name header. Never creates a person. */
public class CurrentPersonArgumentResolver implements HandlerMethodArgumentResolver {

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.getParameterType() == CurrentPerson.class;
    }

    @Override
    public CurrentPerson resolveArgument(MethodParameter parameter, ModelAndViewContainer container,
            NativeWebRequest request, WebDataBinderFactory binderFactory) {
        String header = request.getHeader(CurrentPerson.HEADER);
        if (header == null) {
            throw new ApiException(ErrorCode.PERSON_NAME_MISSING);
        }
        try {
            String decoded = URLDecoder.decode(header, StandardCharsets.UTF_8);
            PersonName name = NameNormalizer.normalize(decoded, CurrentPerson.HEADER);
            return new CurrentPerson(name.display(), name.key());
        } catch (IllegalArgumentException | ApiException ex) {
            throw new ApiException(ErrorCode.PERSON_NAME_MISSING);
        }
    }
}
