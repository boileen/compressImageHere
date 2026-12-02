import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import Toast from '../shared/Toast.jsx'
import RelatedGuides from '../shared/RelatedGuides.jsx'

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <main className="flex-1">{children}<RelatedGuides /></main>
      <Footer />
      <Toast />
    </div>
  )
}
