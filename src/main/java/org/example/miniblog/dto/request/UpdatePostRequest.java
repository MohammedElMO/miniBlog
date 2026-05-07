package org.example.miniblog.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
public class UpdatePostRequest {

    @Size(max = 300, message = "Title must not exceed 300 characters")
    private String title;

    private String content;

    private List<Long> tagIds;

    private String url;
}
