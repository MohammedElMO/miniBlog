package org.example.miniblog.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.miniblog.model.User;

@Getter
@AllArgsConstructor
public class AuthorResponse {
    private Long id;
    private String username;
    private String email;

    public static AuthorResponse from(User user) {
        return new AuthorResponse(user.getId(), user.getUsername(), user.getEmail());
    }
}
