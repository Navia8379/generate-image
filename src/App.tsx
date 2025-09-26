import React from 'react';
import { AppProvider } from './context/AppContext';
import { useToast } from './hooks/useToast';
import MainLayout from './components/Layout/MainLayout';
import Toast from './components/Common/Toast';

function AppContent() {
  const { messages, removeToast } = useToast();

  return (
    <>
      <MainLayout />
      <Toast messages={messages} onRemove={removeToast} />
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;







