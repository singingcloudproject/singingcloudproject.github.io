import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import ServicePage from './pages/ServicePage.jsx'
import NichePage from './pages/NichePage.jsx'
import { BlogIndex, BlogPost } from './pages/Blog.jsx'
import FreeCheckPage from './pages/FreeCheckPage.jsx'
import WorkPage from './pages/WorkPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import NotFound from './pages/NotFound.jsx'
import { ROUTES, OLD_PATHS } from './data/routes.js'
import { OLD_SLUGS } from './data/services.js'

// One route per page in src/data/routes.js (English and Russian), plus redirects for old addresses
const PAGE = { home: Home, service: ServicePage, niche: NichePage, blog: BlogIndex, post: BlogPost, check: FreeCheckPage, contact: ContactPage, work: WorkPage }

export default function App() {
  return (
    <Layout>
      <Routes>
        {ROUTES.map((r) => {
          const Page = PAGE[r.kind]
          return <Route key={r.path} path={r.path} element={<Page key={r.path} item={r.item} />} />
        })}
        {Object.entries(OLD_SLUGS).map(([old, slug]) => <Route key={old} path={`/services/${old}`} element={<Navigate to={`/services/${slug}/`} replace />} />)}
        {Object.entries(OLD_PATHS).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
