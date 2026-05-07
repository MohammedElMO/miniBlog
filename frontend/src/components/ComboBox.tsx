import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react'
import { useState } from 'react'
import { type Tag, useTags } from "../hooks";

interface HashTagListProps {
    onSelect: (tag: Tag) => void;
}

export default function ComboBoxListTag({ onSelect }: HashTagListProps) {
    const [selectedTag, setSelectedTag] = useState({} as Tag)
    const [query, setQuery] = useState('')
    const { tags } = useTags()

    const filteredTags =
        query === ''
            ? tags
            : tags.filter((tag) => {
                return tag?.name?.toLowerCase().includes(query.toLowerCase())
            })

    const handleSelect = (tag: Tag) => {
        setSelectedTag(tag)
        if (tag) onSelect(tag)
    }

    return (
        <div className="form-group ">
            <Combobox value={selectedTag} onChange={handleSelect} onClose={() => setQuery('')}>
                <div className="relative">
                    <ComboboxInput
                        className="w-full"
                        displayValue={(tag: Tag) => tag?.name?.toString() || ''}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search tags..."
                    />
                    <ComboboxOptions anchor="bottom start" className="card shadow-md mt-1 w-[var(--input-width)] z-50 bg-white border border-[var(--border)] max-h-60 overflow-auto py-1">
                        {filteredTags.length === 0 && query !== '' ? (
                            <div className="px-4 py-2 text-sm text-gray-500">Nothing found.</div>
                        ) : (
                            filteredTags.map((tag) => (
                                <ComboboxOption 
                                    key={tag?.id}
                                    value={tag} 
                                    className="px-4 py-2 text-sm cursor-pointer data-[focus]:bg-[var(--primary-light)] data-[focus]:text-[var(--primary)]"
                                >
                                    {tag?.name}
                                </ComboboxOption>
                            ))
                        )}
                    </ComboboxOptions>
                </div>
            </Combobox>
        </div>
    )
}
