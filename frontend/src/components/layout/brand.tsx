import { CloudUpload } from 'lucide-react'

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 font-semibold text-white">
      <span className="brand-gradient grid size-8 place-items-center rounded-lg">
        <CloudUpload aria-hidden className="size-4.5" />
      </span>
      CloudCareer AI
    </span>
  )
}
