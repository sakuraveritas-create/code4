import { useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface YearSelectorSectionProps {
  onYearChange?: (year: number) => void
}

export default function YearSelectorSection({ onYearChange }: YearSelectorSectionProps) {
  const [selectedYear, setSelectedYear] = useState('2026')

  const handleChange = (value: string) => {
    setSelectedYear(value)
    onYearChange?.(parseInt(value))
  }

  return (
    <section className="w-full py-4">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">年份</span>
          <Select value={selectedYear} onValueChange={handleChange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['2024', '2025', '2026', '2027', '2028'].map(year => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  )
}
