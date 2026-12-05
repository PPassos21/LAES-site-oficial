export type SiteContent = {
  name: string
  fullName: string
  institution: string
  city: string
  tagline: string
  description: string
  email: string
  whatsapp: string
  instagram: string
  instagramHandle?: string
  linkedin: string
  address: string
  formEndpoint: string
  domainHint: string
  tutor?: string
  courseCoordination?: string
}

export type HomeContent = {
  heroKicker: string
  heroTitle: string
  heroText: string
  highlights: { title: string; text: string }[]
  ctaPrimary: { label: string; to: string }
  ctaSecondary: { label: string; to: string }
}

export type AboutContent = {
  mission: string
  vision: string
  values: { title: string; text: string }[]
  history: { year: string; title: string; text: string }[]
}

export type BoardMember = {
  id: string
  name: string
  role: string
  bio: string
  photo: string
}

export type BoardContent = {
  intro: string
  members: BoardMember[]
}

export type ProjectItem = {
  id: string
  title: string
  status: string
  tags: string[]
  summary: string
  description: string
}

export type ProjectsContent = {
  intro: string
  items: ProjectItem[]
}

export type EventItem = {
  id: string
  title: string
  slug: string
  category: string
  date: string
  location: string
  summary: string
  description: string
  registrationOpen: boolean
}

export type EventsContent = {
  intro: string
  items: EventItem[]
}

export type SelectionContent = {
  title: string
  intro: string
  status: string
  steps: { title: string; text: string }[]
  requirements: string[]
  cta: { label: string; to: string }
}

export type PartnerItem = {
  id: string
  name: string
  type: string
  description: string
  url: string
}

export type PartnersContent = {
  intro: string
  items: PartnerItem[]
}
