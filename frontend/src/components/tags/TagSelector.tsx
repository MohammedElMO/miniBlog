import { Autocomplete, TextField, createFilterOptions } from '@mui/material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchTags, createTag } from '../../api/tags'
import type { Tag } from '../../types'

interface TagSelectorProps {
  value: Tag[]
  onChange: (tags: Tag[]) => void
}

const filter = createFilterOptions<Tag>()

export default function TagSelector({ value, onChange }: TagSelectorProps) {
  const queryClient = useQueryClient()

  const { data: tags = [], isLoading } = useQuery({ queryKey: ['tags'], queryFn: fetchTags })

  const { mutateAsync: createNewTag } = useMutation({
    mutationFn: createTag,
    onSuccess: (newTag) => {
      queryClient.setQueryData(['tags'], (old: Tag[] = []) => [...old, newTag])
    },
  })

  return (
    <Autocomplete
      multiple
      options={tags}
      value={value}
      onChange={async (_, newValue) => {
        const last = newValue[newValue.length - 1] as any
        if (last?.inputValue) {
          try {
            const created = await createNewTag(last.inputValue)
            newValue.pop()
            newValue.push(created)
            onChange(newValue as Tag[])
          } catch {
            // noop
          }
        } else {
          onChange(newValue as Tag[])
        }
      }}
      filterOptions={(options, params) => {
        const filtered = filter(options, params)
        const { inputValue } = params
        const exists = options.some(o => inputValue.toLowerCase() === o.name.toLowerCase())
        if (inputValue !== '' && !exists) {
          filtered.push({ inputValue, name: `Add "${inputValue}"`, id: -1 } as any)
        }
        return filtered
      }}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option
        if ((option as any).inputValue) return (option as any).inputValue
        return option.name
      }}
      isOptionEqualToValue={(opt, val) => opt.id === val.id}
      loading={isLoading}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder="Select or create tags…"
          size="small"
          sx={{ '& .MuiOutlinedInput-root': { fontSize: '13.5px', backgroundColor: 'var(--bg-white)' } }}
        />
      )}
      sx={{
        '& .MuiChip-root': {
          backgroundColor: 'var(--primary-light)',
          color: 'var(--primary)',
          borderRadius: '6px',
          fontWeight: 500,
          fontSize: '12px',
        },
      }}
    />
  )
}
