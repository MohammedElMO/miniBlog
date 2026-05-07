package org.example.miniblog.controller;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.Comment;
import org.example.miniblog.model.Post;
import org.example.miniblog.model.User;
import org.example.miniblog.service.CommentService;
import org.example.miniblog.service.PostService;
import org.example.miniblog.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentRestController {

    private final CommentService commentService;
    private final PostService postService;
    private final UserService userService;

    @PostMapping
    public ResponseEntity<?> createComment(@RequestBody Map<String, Object> body) {
        String content = (String) body.get("content");
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Comment content is required"));
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> postMap = (Map<String, Object>) body.get("post");
        @SuppressWarnings("unchecked")
        Map<String, Object> authorMap = (Map<String, Object>) body.get("author");

        if (postMap == null || authorMap == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Post and author are required"));
        }

        Long postId = ((Number) postMap.get("id")).longValue();
        Long authorId = ((Number) authorMap.get("id")).longValue();

        Post post = postService.getPostById(postId);
        User author = userService.getUserById(authorId);
        if (post == null || author == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Post or author not found"));
        }

        Comment comment = new Comment();
        comment.setContent(content);
        comment.setPost(post);
        comment.setAuthor(author);

        var created = commentService.createComment(comment);
        return ResponseEntity
                .created(URI.create("/api/comments/" + created.getId()))
                .body(toDto(created));
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<?> viewPostComments(@PathVariable Long postId) {
        List<Comment> comments = commentService.getCommentsOfPost(postId);
        List<Map<String, Object>> dtos = comments.stream().map(this::toDto).toList();
        return ResponseEntity.ok(dtos);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> dropComment(@PathVariable Long id) {
        commentService.deleteComment(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toDto(Comment c) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", c.getId());
        dto.put("content", c.getContent());
        dto.put("createdAt", c.getCreatedAt());
        dto.put("postId", c.getPost() != null ? c.getPost().getId() : null);
        dto.put("authorId", c.getAuthor() != null ? c.getAuthor().getId() : null);
        dto.put("authorName", c.getAuthor() != null ? c.getAuthor().getUsername() : null);
        return dto;
    }
}
