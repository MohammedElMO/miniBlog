package org.example.miniblog.model.posts_types;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.example.miniblog.model.Post;

@Entity
@DiscriminatorValue("ARTICLE")
@Getter
@Setter
@NoArgsConstructor
public class Article extends Post {
}
