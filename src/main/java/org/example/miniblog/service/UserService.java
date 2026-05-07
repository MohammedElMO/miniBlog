package org.example.miniblog.service;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.User;
import org.example.miniblog.respository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

	private final UserRepository userRepository;

	public User addUser(User user) {
		return userRepository.save(user);
	}

	public void deleteUser(Long userId) {
		userRepository.deleteById(userId);
	}

	public User modifyUser(User sentUser) {
		var existing = userRepository.findById(sentUser.getId()).orElse(null);
		if (existing == null)
			return null;
		existing.setEmail(sentUser.getEmail());
		existing.setUsername(sentUser.getUsername());
		return userRepository.save(existing);
	}

	public List<User> getAllUsers() {
		return userRepository.findAll();
	}

	public User getUserById(Long id) {
		return userRepository.findById(id).orElse(null);
	}

	public User getUserByUsername(String username) {
		return userRepository.findByUsername(username).orElse(null);
	}

	public User authenticate(String username, String password) {
		return userRepository.findByUsernameAndPassword(username, password).orElse(null);
	}
}
