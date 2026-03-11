import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Discovery from './pages/Discovery';
import Matches from './pages/Matches';
import Chat from './pages/Chat';
import MapView from './pages/MapView';
import ShakeDiscovery from './pages/ShakeDiscovery';
import Profile from './pages/Profile';
import EditProfile from './pages/settings/EditProfile';
import LocationSettings from './pages/settings/LocationSettings';
import NotificationsSettings from './pages/settings/NotificationsSettings';
import PrivacySettings from './pages/settings/PrivacySettings';
import PreferencesSettings from './pages/settings/PreferencesSettings';
import SecuritySettings from './pages/settings/SecuritySettings';
import BugReport from './pages/BugReport';
import LikesReceived from './pages/LikesReceived';
import ProfileViews from './pages/ProfileViews';
import ForgotPassword from './pages/ForgotPassword';
import VerifyEmail from './pages/VerifyEmail';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const token = useAuthStore(state => state.token);
  return token ? children : <Navigate to="/login" />;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/discovery" element={
          <ProtectedRoute>
            <Discovery />
          </ProtectedRoute>
        } />

        <Route path="/matches" element={
          <ProtectedRoute>
            <Matches />
          </ProtectedRoute>
        } />

        <Route path="/chat/:matchId" element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        } />

        <Route path="/map" element={
          <ProtectedRoute>
            <MapView />
          </ProtectedRoute>
        } />

        <Route path="/shake" element={
          <ProtectedRoute>
            <ShakeDiscovery />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        <Route path="/settings/profile" element={
          <ProtectedRoute>
            <EditProfile />
          </ProtectedRoute>
        } />

        <Route path="/settings/location" element={
          <ProtectedRoute>
            <LocationSettings />
          </ProtectedRoute>
        } />

        <Route path="/settings/notifications" element={
          <ProtectedRoute>
            <NotificationsSettings />
          </ProtectedRoute>
        } />

        <Route path="/settings/privacy" element={
          <ProtectedRoute>
            <PrivacySettings />
          </ProtectedRoute>
        } />

        <Route path="/settings/preferences" element={
          <ProtectedRoute>
            <PreferencesSettings />
          </ProtectedRoute>
        } />
        
        <Route path="/bug-report" element={
          <ProtectedRoute>
            <BugReport />
          </ProtectedRoute>
        } />
        
        <Route path="/likes" element={
          <ProtectedRoute>
            <LikesReceived />
          </ProtectedRoute>
        } />
        <Route path="/views" element={
          <ProtectedRoute>
            <ProfileViews />
          </ProtectedRoute>
        } />
        
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        <Route path="/settings/security" element={
          <ProtectedRoute><SecuritySettings /></ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/discovery" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
