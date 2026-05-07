package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.dto.request.CreatePostRequest;
import org.example.miniblog.dto.request.UpdatePostRequest;
import org.example.miniblog.dto.response.PostResponse;
import org.example.miniblog.model.Post;
import org.example.miniblog.model.User;
import org.example.miniblog.model.posts_types.Article;
import org.example.miniblog.model.posts_types.VideoPost;
import org.example.miniblog.service.PostService;
import org.example.miniblog.service.TagService;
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
    private final TagService tagService;

    @GetMapping
    public ResponseEntity<List<PostResponse>> viewAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts().stream().map(PostResponse::from).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> viewPost(@PathVariable Long id) {
        Post post = postService.getPostById(id);
        if (post == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(PostResponse.from(post));
    }

    @PostMapping
    public ResponseEntity<?> createPost(@Valid @RequestBody CreatePostRequest req, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        Post post;
        if ("VIDEO".equalsIgnoreCase(req.getPostType())) {
            VideoPost vp = new VideoPost();
            vp.setUrl(req.getUrl());
            post = vp;
        } else {
            post = new Article();
        }
        post.setTitle(req.getTitle());
        post.setContent(req.getContent());
        post.setAuthor(userService.getUserById(sessionUser.getId()));

        Post created = postService.addPost(post);

        if (req.getTagIds() != null && !req.getTagIds().isEmpty()) {
            postService.setTagsOnPost(created, req.getTagIds(), tagService);
            created = postService.getPostById(created.getId());
        }

        return ResponseEntity.created(URI.create("/api/posts/" + created.getId()))
                .body(PostResponse.from(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editPost(@Valid @RequestBody UpdatePostRequest req,
                                      @PathVariable Long id, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        Post existing = postService.getPostById(id);
        if (existing == null) return ResponseEntity.notFound().build();
        if (!existing.getAuthor().getId().equals(sessionUser.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only edit your own posts"));
        }

        if (req.getTitle() != null && !req.getTitle().isBlank()) existing.setTitle(req.getTitle());
        if (req.getContent() != null) existing.setContent(req.getContent());
        if (existing instanceof VideoPost vp && req.getUrl() != null) vp.setUrl(req.getUrl());

        Post saved = postService.addPost(existing);

        if (req.getTagIds() != null) {
            postService.setTagsOnPost(saved, req.getTagIds(), tagService);
            saved = postService.getPostById(saved.getId());
        }

        return ResponseEntity.ok(PostResponse.from(saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable Long id, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        Post post = postService.getPostById(id);
        if (post == null) return ResponseEntity.notFound().build();
        if (!post.getAuthor().getId().equals(sessionUser.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only delete your own posts"));
        }

        postService.deletePost(id);
        return ResponseEntity.noContent().build();
    }
}
