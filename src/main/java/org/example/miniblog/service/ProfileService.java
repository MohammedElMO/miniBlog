package org.example.miniblog.service;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.Profile;
import org.example.miniblog.model.User;
import org.example.miniblog.respository.ProfileRepository;
import org.example.miniblog.respository.UserRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    public Profile getByUserId(Long userId) {
        return profileRepository.findByUser_Id(userId).orElse(null);
    }

    public Profile createOrUpdate(Long userId, String bio, String avatar) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return null;

        Profile profile = profileRepository.findByUser_Id(userId).orElse(new Profile());
        profile.setUser(user);
        profile.setBio(bio);
        profile.setAvatar(avatar);
        return profileRepository.save(profile);
    }
}
