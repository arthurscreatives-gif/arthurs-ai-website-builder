const suggestions = [
  'Build a business website',
  'Create an e-commerce store',
  'Add a new page',
  'Redesign the header',
  'Change the color scheme',
  'Improve mobile responsiveness',
  'Add an animated hero section',
  'Create a professional footer',
]

export function SuggestedPrompts({
  onSelect,
}: {
  onSelect: (prompt: string) => void
}) {
  return (
    <div className="suggested-prompts" aria-label="Suggested prompts">
      {suggestions.map((suggestion) => (
        <button
          type="button"
          key={suggestion}
          onClick={() => onSelect(`${suggestion}.`)}
        >
          {suggestion}
        </button>
      ))}
    </div>
  )
}
