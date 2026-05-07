package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.dto.request.UpdateProfileRequest;
import org.example.miniblog.dto.response.ProfileResponse;
import org.example.miniblog.model.Profile;
import org.example.miniblog.model.User;
import org.example.miniblog.service.ProfileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
public class ProfileRestController {

    private final ProfileService profileService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<ProfileResponse> getProfileByUser(@PathVariable Long userId) {
        Profile profile = profileService.getByUserId(userId);
        if (profile == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ProfileResponse.from(profile));
    }

    @PutMapping("/user/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long userId,
                                           @RequestBody UpdateProfileRequest req,
                                           HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        if (!sessionUser.getId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        Profile profile = profileService.createOrUpdate(userId,
                req.getBio() != null ? req.getBio() : "",
                req.getAvatar() != null ? req.getAvatar() : "");
        if (profile == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(ProfileResponse.from(profile));
    }
}
