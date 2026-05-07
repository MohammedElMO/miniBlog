package org.example.miniblog.controller;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.User;
import org.example.miniblog.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserRestController {

	private final UserService userService;

	@GetMapping
	public ResponseEntity<List<User>> viewAllUsers() {
		return ResponseEntity.ok(userService.getAllUsers());
	}

	@GetMapping("/{id}")
	public ResponseEntity<User> viewUserDetails(@PathVariable Long id) {
		User user = userService.getUserById(id);
		if (user == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(user);
	}

	@PostMapping
	public ResponseEntity<User> signUp(@RequestBody User user) {
		User createdUser = userService.addUser(user);
		return ResponseEntity
				.created(URI.create("/api/users/" + createdUser.getId()))
				.body(createdUser);
	}

	@PutMapping
	public ResponseEntity<User> updateUser(@RequestBody User userChanges) {
		User updatedUser = userService.modifyUser(userChanges);
		if (updatedUser == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(updatedUser);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
		userService.deleteUser(id);
		return ResponseEntity.noContent().build();
	}
}