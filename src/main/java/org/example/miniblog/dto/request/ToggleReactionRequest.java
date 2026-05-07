package org.example.miniblog.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ToggleReactionRequest {

    @NotBlank(message = "Reaction type is required")
    private String type;
}
