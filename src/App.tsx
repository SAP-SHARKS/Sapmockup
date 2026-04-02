import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Builder from "./pages/Builder"
import Preview from "./pages/Preview"
import Interview from "./pages/Interview"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/builder/:projectId" element={<Builder />} />
        <Route path="/preview/:id" element={<Preview />} />
        <Route path="/interview/:projectId" element={<Interview />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
