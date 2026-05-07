package org.example.miniblog.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.miniblog.model.Tag;

@Getter
@AllArgsConstructor
public class TagResponse {
    private Long id;
    private String name;

    public static TagResponse from(Tag tag) {
        return new TagResponse(tag.getId(), tag.getName());
    }
}
