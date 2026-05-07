package org.example.miniblog.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Map;

@Getter
@AllArgsConstructor
public class ReactionResponse {
    private Map<String, Long> counts;
    private boolean toggled;
}
