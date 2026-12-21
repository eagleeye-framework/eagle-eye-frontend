import { BookOpen, Clock3 } from 'lucide-react'
import { SectionDialog } from './SectionDialog'

export function PlaceDetails({
  placeName,
  onClose,
}: {
  placeName?: string
  onClose: () => void
}) {
  return (
    <SectionDialog
      title={placeName ?? 'Know more about the place'}
      description={
        placeName
          ? 'Local history, cultural facts and travel tips.'
          : 'Choose a country, region or city to explore its history, culture and travel tips.'
      }
      eyebrow={
        <>
          <BookOpen size={16} aria-hidden="true" /> ABOUT THIS PLACE
        </>
      }
      closeLabel="Close place information"
      onClose={onClose}
    >
      <div className="place-dialog-status">
        <Clock3 size={24} strokeWidth={1.5} aria-hidden="true" />
        <p>In development</p>
      </div>
    </SectionDialog>
  )
}
