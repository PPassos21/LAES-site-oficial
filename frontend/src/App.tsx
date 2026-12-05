import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from './components/layout/PublicLayout'
import { ThemeProvider } from './lib/theme'
import { AboutPage } from './pages/AboutPage'
import { BoardPage } from './pages/BoardPage'
import { ContactPage } from './pages/ContactPage'
import { EventDetailPage } from './pages/EventDetailPage'
import { EventsPage } from './pages/EventsPage'
import { HomePage } from './pages/HomePage'
import { PartnersPage } from './pages/PartnersPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { SelectionPage } from './pages/SelectionPage'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="sobre" element={<AboutPage />} />
            <Route path="diretoria" element={<BoardPage />} />
            <Route path="projetos" element={<ProjectsPage />} />
            <Route path="eventos" element={<EventsPage />} />
            <Route path="eventos/:slug" element={<EventDetailPage />} />
            <Route path="processo-seletivo" element={<SelectionPage />} />
            <Route path="parceiros" element={<PartnersPage />} />
            <Route path="contato" element={<ContactPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
