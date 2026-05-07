package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.Post;
import org.example.miniblog.model.User;
import org.example.miniblog.model.posts_types.Article;
import org.example.miniblog.model.posts_types.VideoPost;
import org.example.miniblog.service.PostService;
import org.example.miniblog.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostRestController {

    private final PostService postService;
    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<Post>> viewAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Post> viewPost(@PathVariable Long id) {
        var post = postService.getPostById(id);
        if (post == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(post);
    }

    @PostMapping
    public ResponseEntity<?> createPost(@RequestBody Map<String, Object> body, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        String postType = (String) body.getOrDefault("postType", "ARTICLE");
        String title = (String) body.get("title");
        String content = (String) body.get("content");

        if (title == null || title.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Title is required"));
        }

        Post post;
        if ("VIDEO".equals(postType)) {
            VideoPost vp = new VideoPost();
            vp.setUrl((String) body.get("url"));
            post = vp;
        } else {
            post = new Article();
        }
        post.setTitle(title);
        post.setContent(content);

        User author = userService.getUserById(sessionUser.getId());
        post.setAuthor(author);

        var created = postService.addPost(post);
        return ResponseEntity
                .created(URI.create("/api/posts/" + created.getId()))
                .body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editPost(@RequestBody Map<String, Object> body, @PathVariable Long id, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        var existing = postService.getPostById(id);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }
        if (!existing.getAuthor().getId().equals(sessionUser.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only edit your own posts"));
        }

        existing.setTitle((String) body.getOrDefault("title", existing.getTitle()));
        existing.setContent((String) body.getOrDefault("content", existing.getContent()));

        if (existing instanceof VideoPost vp && body.containsKey("url")) {
            vp.setUrl((String) body.get("url"));
        }

        return ResponseEntity.ok(postService.addPost(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable Long id, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        var post = postService.getPostById(id);
        if (post == null) {
            return ResponseEntity.notFound().build();
        }
        if (!post.getAuthor().getId().equals(sessionUser.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only delete your own posts"));
        }

        postService.deletePost(id);
        return ResponseEntity.noContent().build();
    }
}
