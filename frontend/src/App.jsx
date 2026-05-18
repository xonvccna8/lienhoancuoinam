import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Registration from './pages/Registration';
import Admin from './pages/Admin';

function App() {
  return (
    <Router>
      <div className="glass-container">
        <div className="nav-bar">
          <Link to="/" className="nav-link">Trang Đăng Ký</Link>
          <Link to="/admin" className="nav-link">Giáo Viên</Link>
        </div>
        
        <Routes>
          <Route path="/" element={<Registration />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
