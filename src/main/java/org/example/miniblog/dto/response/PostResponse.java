package org.example.miniblog.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.miniblog.model.Post;
import org.example.miniblog.model.posts_types.VideoPost;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
public class PostResponse {
    private Long id;
    private String title;
    private String content;
    private LocalDateTime createdAt;
    private String postType;
    private String url;
    private AuthorResponse author;
    private List<TagResponse> tags;

    public static PostResponse from(Post post) {
        String postType = post instanceof VideoPost ? "VIDEO" : "ARTICLE";
        String url = post instanceof VideoPost vp ? vp.getUrl() : null;
        AuthorResponse author = post.getAuthor() != null ? AuthorResponse.from(post.getAuthor()) : null;
        List<TagResponse> tags = post.getTags() != null
                ? post.getTags().stream().map(TagResponse::from).toList()
                : List.of();
        return new PostResponse(post.getId(), post.getTitle(), post.getContent(),
                post.getCreatedAt(), postType, url, author, tags);
    }
}
