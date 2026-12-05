import { BookOpen, Briefcase, Code, Coffee, Copy, Phone, ShoppingCart, Star, type LucideIcon } from 'lucide-react'

/** Category names. A task saves the key (in its `icon` field), not the name. */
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

/** The category of a task; unknown or missing values count as General. */
export const categoryOf = (icon: string) => (icon in iconLabels ? icon : 'copy')
