package org.example.miniblog.service;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.*;
import org.example.miniblog.respository.PostRepository;
import org.example.miniblog.respository.ReactionRepository;
import org.example.miniblog.respository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReactionService {

    private final ReactionRepository reactionRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;

    public Reaction toggleReaction(Long userId, Long postId, ReactionType type) {
        ReactionId id = new ReactionId(userId, postId);
        var existing = reactionRepository.findById(id).orElse(null);

        if (existing != null) {
            if (existing.getType() == type) {
                // Same type — remove it (toggle off)
                reactionRepository.delete(existing);
                return null;
            }
            // Different type — update
            existing.setType(type);
            existing.setDate(LocalDateTime.now());
            return reactionRepository.save(existing);
        }

        // New reaction
        User user = userRepository.findById(userId).orElse(null);
        Post post = postRepository.findById(postId).orElse(null);
        if (user == null || post == null) return null;

        Reaction reaction = new Reaction();
        reaction.setId(id);
        reaction.setUser(user);
        reaction.setPost(post);
        reaction.setType(type);
        reaction.setDate(LocalDateTime.now());
        return reactionRepository.save(reaction);
    }

    public List<Reaction> getReactionsForPost(Long postId) {
        return reactionRepository.findByIdPostId(postId);
    }

    public Map<ReactionType, Long> getReactionCountsForPost(Long postId) {
        Map<ReactionType, Long> counts = new EnumMap<>(ReactionType.class);
        for (ReactionType type : ReactionType.values()) {
            counts.put(type, reactionRepository.countByIdPostIdAndType(postId, type));
        }
        return counts;
    }
}
