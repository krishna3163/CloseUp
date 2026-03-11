import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      updateProfile: async (fields) => {
          try {
              const token = localStorage.getItem('auth-storage') ? JSON.parse(localStorage.getItem('auth-storage')).state.token : null;
              const res = await fetch('http://localhost:5000/api/users/profile', {
                  method: 'PUT',
                  headers: { 
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify(fields)
              });
              const updatedUser = await res.json();
              if (res.ok) set({ user: updatedUser });
              return res.ok;
          } catch (err) {
              console.error(err);
              return false;
          }
      },
      updateSettings: async (category, settings) => {
          try {
              const token = localStorage.getItem('auth-storage') ? JSON.parse(localStorage.getItem('auth-storage')).state.token : null;
              const res = await fetch('http://localhost:5000/api/users/settings', {
                  method: 'PUT',
                  headers: { 
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({ category, settings })
              });
              const updatedSettings = await res.json();
              if (res.ok) {
                  set((state) => ({
                      user: {
                          ...state.user,
                          settings: {
                              ...state.user.settings,
                              [category]: updatedSettings
                          }
                      }
                  }));
              }
              return res.ok;
          } catch (err) {
              console.error(err);
              return false;
          }
      },
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export default useAuthStore;
