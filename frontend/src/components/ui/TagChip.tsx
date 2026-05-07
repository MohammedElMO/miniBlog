interface TagChipProps {
  label: string
  onClick?: () => void
}

export default function TagChip({ label, onClick }: TagChipProps) {
  if (onClick) {
    return (
      <button className="tag-chip" onClick={onClick} type="button">
        #{label}
      </button>
    )
  }
  return <span className="tag-chip">#{label}</span>
}
