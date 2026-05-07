package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.dto.request.CreateCommentRequest;
import org.example.miniblog.dto.response.CommentResponse;
import org.example.miniblog.model.Comment;
import org.example.miniblog.model.Post;
import org.example.miniblog.model.User;
import org.example.miniblog.service.CommentService;
import org.example.miniblog.service.PostService;
import org.example.miniblog.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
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
    public ResponseEntity<?> createComment(@Valid @RequestBody CreateCommentRequest req, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        Post post = postService.getPostById(req.getPostId());
        User author = userService.getUserById(req.getAuthorId());
        if (post == null || author == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Post or author not found"));
        }

        Comment comment = new Comment();
        comment.setContent(req.getContent());
        comment.setPost(post);
        comment.setAuthor(author);

        Comment created = commentService.createComment(comment);
        return ResponseEntity.created(URI.create("/api/comments/" + created.getId()))
                .body(CommentResponse.from(created));
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<List<CommentResponse>> viewPostComments(@PathVariable Long postId) {
        return ResponseEntity.ok(commentService.getCommentsOfPost(postId).stream()
                .map(CommentResponse::from).toList());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> dropComment(@PathVariable Long id, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) return ResponseEntity.status(401).build();
        commentService.deleteComment(id);
        return ResponseEntity.noContent().build();
    }
}
