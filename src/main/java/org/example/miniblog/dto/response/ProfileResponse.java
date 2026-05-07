package org.example.miniblog.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.miniblog.model.Profile;

@Getter
@AllArgsConstructor
public class ProfileResponse {
    private Long id;
    private String bio;
    private String avatar;
    private Long userId;

    public static ProfileResponse from(Profile profile) {
        Long userId = profile.getUser() != null ? profile.getUser().getId() : null;
        return new ProfileResponse(profile.getId(), profile.getBio(), profile.getAvatar(), userId);
    }
}
