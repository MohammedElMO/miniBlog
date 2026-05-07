package org.example.miniblog.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.miniblog.dto.request.ToggleReactionRequest;
import org.example.miniblog.dto.response.ReactionResponse;
import org.example.miniblog.model.Reaction;
import org.example.miniblog.model.ReactionType;
import org.example.miniblog.model.User;
import org.example.miniblog.service.ReactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/posts/{postId}/reactions")
@RequiredArgsConstructor
public class ReactionRestController {

    private final ReactionService reactionService;

    @GetMapping
    public ResponseEntity<?> getReactions(@PathVariable Long postId) {
        Map<String, Long> counts = toStringMap(reactionService.getReactionCountsForPost(postId));
        return ResponseEntity.ok(Map.of("counts", counts));
    }

    @PostMapping
    public ResponseEntity<?> toggleReaction(@PathVariable Long postId,
                                            @Valid @RequestBody ToggleReactionRequest req,
                                            HttpSession session) {
        User user = (User) session.getAttribute("loggedInUser");
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        ReactionType type;
        try {
            type = ReactionType.valueOf(req.getType());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid reaction type"));
        }

        Reaction reaction = reactionService.toggleReaction(user.getId(), postId, type);
        Map<String, Long> counts = toStringMap(reactionService.getReactionCountsForPost(postId));
        return ResponseEntity.ok(new ReactionResponse(counts, reaction != null));
    }

    private Map<String, Long> toStringMap(Map<ReactionType, Long> source) {
        Map<String, Long> result = new LinkedHashMap<>();
        source.forEach((k, v) -> result.put(k.name(), v));
        return result;
    }
}
