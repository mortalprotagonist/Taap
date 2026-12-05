import { BookOpen, Briefcase, Code, Coffee, Copy, Phone, ShoppingCart, Star, type LucideIcon } from 'lucide-react'

/** Names shown under each icon. The keys above them are what gets saved with a task. */
export const iconLabels: Record<string, string> = {
  coffee: 'Break',
  copy: 'General',
  code: 'Code',
  work: 'Work',
  book: 'Study',
  call: 'Call',
  shop: 'Shopping',
  star: 'Special',
}

export const taskIcons: Record<string, LucideIcon> = {
  coffee: Coffee,
  copy: Copy,
  code: Code,
  work: Briefcase,
  book: BookOpen,
  call: Phone,
  shop: ShoppingCart,
  star: Star,
}
