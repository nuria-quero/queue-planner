/** Titles and topics may be blank while being written; show this instead. */
export const displayTitle = (s: string | null | undefined) => (s ?? '').trim() || 'Untitled'
