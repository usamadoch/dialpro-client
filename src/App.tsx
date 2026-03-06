import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './components/LoginScreen';
import ExtensionPanel from './components/ExtensionPanel';
import AdminDashboard from './components/AdminDashboard';
import './index.css';

function AppContent() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  if (isAdmin) {
    return <AdminDashboard />;
  }

  return <ExtensionPanel />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
