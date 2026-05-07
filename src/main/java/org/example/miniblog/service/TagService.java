package org.example.miniblog.service;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.Tag;
import org.example.miniblog.respository.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TagService {

    private final TagRepository tagRepository;

    public List<Tag> getAllTags() {
        return tagRepository.findAll();
    }

    public Tag findOrCreate(String name) {
        return tagRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> {
                    Tag tag = new Tag();
                    tag.setName(name);
                    return tagRepository.save(tag);
                });
    }

    public Tag getById(Long id) {
        return tagRepository.findById(id).orElse(null);
    }

    @Transactional
    public Tag renameTag(Long id, String newName) {
        Tag tag = tagRepository.findById(id).orElse(null);
        if (tag == null) return null;
        tag.setName(newName.trim());
        return tagRepository.save(tag);
    }

    @Transactional
    public boolean deleteTag(Long id) {
        if (!tagRepository.existsById(id)) return false;
        tagRepository.deleteById(id);
        return true;
    }
}
