package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.dto.request.CreateTagRequest;
import org.example.miniblog.dto.response.PostResponse;
import org.example.miniblog.dto.response.TagResponse;
import org.example.miniblog.model.Post;
import org.example.miniblog.model.Tag;
import org.example.miniblog.model.User;
import org.example.miniblog.service.PostService;
import org.example.miniblog.service.TagService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagRestController {

    private final TagService tagService;
    private final PostService postService;

    @GetMapping
    public ResponseEntity<List<TagResponse>> getAllTags() {
        return ResponseEntity.ok(tagService.getAllTags().stream().map(TagResponse::from).toList());
    }

    @PostMapping
    public ResponseEntity<?> createTag(@Valid @RequestBody CreateTagRequest req, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        return ResponseEntity.ok(TagResponse.from(tagService.findOrCreate(req.getName().trim())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> renameTag(@PathVariable Long id, @Valid @RequestBody CreateTagRequest req,
                                       HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        Tag renamed = tagService.renameTag(id, req.getName().trim());
        if (renamed == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(TagResponse.from(renamed));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTag(@PathVariable Long id, HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        if (!tagService.deleteTag(id)) return ResponseEntity.notFound().build();
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/posts/{postId}/tags")
    public ResponseEntity<?> setTagsOnPost(@PathVariable Long postId,
                                           @RequestBody Map<String, List<Long>> body,
                                           HttpSession session) {
        User sessionUser = (User) session.getAttribute("loggedInUser");
        if (sessionUser == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        Post post = postService.getPostById(postId);
        if (post == null) return ResponseEntity.notFound().build();
        if (!post.getAuthor().getId().equals(sessionUser.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        postService.setTagsOnPost(post, body.getOrDefault("tagIds", List.of()), tagService);
        return ResponseEntity.ok(PostResponse.from(postService.getPostById(postId)));
    }
}
