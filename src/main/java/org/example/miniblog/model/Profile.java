package org.example.miniblog.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "profile")
@AllArgsConstructor
@Data
@NoArgsConstructor
public class Profile {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;

    @Column(name = "bio")
    private String bio;
    @Column(name = "avatar")
    private String avatar;

    @JsonIgnore
    @OneToOne()
    @JoinColumn(name = "user_id")
    private User user;


}
