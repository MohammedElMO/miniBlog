package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.ReactionType;
import org.example.miniblog.model.User;
import org.example.miniblog.service.ReactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/posts/{postId}/reactions")
@RequiredArgsConstructor
public class ReactionRestController {

    private final ReactionService reactionService;

    @GetMapping
    public ResponseEntity<?> getReactions(@PathVariable Long postId) {
        var counts = reactionService.getReactionCountsForPost(postId);
        var reactions = reactionService.getReactionsForPost(postId);
        return ResponseEntity.ok(Map.of("counts", counts, "reactions", reactions));
    }

    @PostMapping
    public ResponseEntity<?> toggleReaction(@PathVariable Long postId,
                                            @RequestBody Map<String, String> body,
                                            HttpSession session) {
        User user = (User) session.getAttribute("loggedInUser");
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }
        String typeStr = body.get("type");
        ReactionType type;
        try {
            type = ReactionType.valueOf(typeStr);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid reaction type"));
        }
        var reaction = reactionService.toggleReaction(user.getId(), postId, type);
        var counts = reactionService.getReactionCountsForPost(postId);
        return ResponseEntity.ok(Map.of("counts", counts, "toggled", reaction != null));
    }
}
