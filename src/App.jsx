import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Connect from './pages/Connect';
import Login from './pages/Login';
import Review from './pages/Review';
import Polish from './pages/Polish';
import Theme from './pages/Theme';
import Publish from './pages/Publish';
import PortfolioPage from './pages/PortfolioPage';
import ProjectPage from './pages/ProjectPage';
import ScrollToTop from './components/ScrollToTop';
import Signup from'./pages/Signup';

export default function App() {
  return (
    <>
      <ScrollToTop />
     <Routes>
  <Route path="/" element={<Landing />} />
  <Route path="/connect" element={<Connect />} />
  <Route path="/login" element={<Login />} />
  <Route path="/signup" element={<Signup />} />

  <Route path="/review" element={<Review />} />
  <Route path="/polish" element={<Polish />} />
  <Route path="/theme" element={<Theme />} />
  <Route path="/publish" element={<Publish />} />

  <Route path="/preview" element={<PortfolioPage mode="preview" />} />
  <Route path="/preview/:repo" element={<ProjectPage mode="preview" />} />
  <Route path="/p/:slug" element={<PortfolioPage mode="live" />} />
  <Route path="/p/:slug/:repo" element={<ProjectPage mode="live" />} />

  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
    </>
  );
}
