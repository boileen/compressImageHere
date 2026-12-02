import { Route, Routes } from 'react-router-dom'

import Layout from './components/layout/Layout.jsx'
import ResizePage from './pages/ResizePage.jsx'
import CompressPage from './pages/CompressPage.jsx'
import PassportPage from './pages/PassportPage.jsx'
import ConvertHubPage from './pages/ConvertHubPage.jsx'
import FormatPage from './pages/FormatPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import CropPage from './pages/CropPage.jsx'
import AdditionalConverterPage from './pages/AdditionalConverterPage.jsx'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ResizePage />} />
        <Route path="/crop-image" element={<CropPage />} />
        <Route path="/compress" element={<CompressPage />} />
        <Route path="/passport-size" element={<PassportPage />} />
        <Route path="/convert" element={<ConvertHubPage />} />
        <Route path="/convert-to-jpg" element={<FormatPage format="jpg" />} />
        <Route path="/convert-to-png" element={<FormatPage format="png" />} />
        <Route path="/convert-to-webp" element={<FormatPage format="webp" />} />
        <Route path="/image-to-pdf" element={<FormatPage format="image-to-pdf" />} />
        <Route path="/pdf-to-images" element={<FormatPage format="pdf-to-images" />} />
        <Route path="/convert-heic" element={<AdditionalConverterPage key="heic" kind="heic" />} />
        <Route path="/convert-svg" element={<AdditionalConverterPage key="svg" kind="svg" />} />
        <Route path="/convert-to-avif" element={<AdditionalConverterPage key="avif" kind="avif" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}
