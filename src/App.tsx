import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DesignersPage from './pages/DesignersPage';
import EditorPage from './pages/EditorPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<DesignersPage />} />
        <Route path="editor" element={<EditorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;

