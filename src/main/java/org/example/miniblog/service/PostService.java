package org.example.miniblog.service;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.Post;
import org.example.miniblog.respository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;

    public Post addPost(Post post) {
        return postRepository.save(post);
    }

    @Transactional
    public boolean deletePost(Long postId) {
        var post = postRepository.findById(postId).orElse(null);
        if (post == null) return false;
        post.getTags().clear();
        postRepository.delete(post);
        return true;
    }

    public Post modifyPost(Post post, Long postId) {
        var existing = postRepository.findById(postId).orElse(null);
        if (existing == null) return null;
        existing.setTitle(post.getTitle());
        existing.setContent(post.getContent());
        return postRepository.save(existing);
    }

    public List<Post> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    public Post getPostById(Long id) {
        return postRepository.findById(id).orElse(null);
    }

    public List<Post> getPostsByAuthor(Long authorId) {
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(authorId);
    }
}
