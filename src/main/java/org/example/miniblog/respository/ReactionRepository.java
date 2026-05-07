package org.example.miniblog.respository;

import org.example.miniblog.model.Reaction;
import org.example.miniblog.model.ReactionId;
import org.example.miniblog.model.ReactionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReactionRepository extends JpaRepository<Reaction, ReactionId> {
    List<Reaction> findByIdPostId(Long postId);

    long countByIdPostIdAndType(Long postId, ReactionType type);
}
