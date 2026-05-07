package org.example.miniblog.controller;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.Profile;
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
    public ResponseEntity<Profile> getProfileByUser(@PathVariable Long userId) {
        Profile profile = profileService.getByUserId(userId);
        if (profile == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/user/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long userId, @RequestBody Map<String, String> body) {
        String bio = body.getOrDefault("bio", "");
        String avatar = body.getOrDefault("avatar", "");
        Profile profile = profileService.createOrUpdate(userId, bio, avatar);
        if (profile == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(profile);
    }
}
