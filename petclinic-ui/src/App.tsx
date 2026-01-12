import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import { OAuthCallback } from "./auth/OauthCallback";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import OwnersPage from "./pages/OwnersPage";
import OwnerDetailsPage from "./pages/OwnerDetailsPage";
import PetDetailsPage from "./pages/PetDetailsPage";
import PetsPage from "./pages/PetsPage";
import VisitsPage from "./pages/VisitsPage";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/oauth/callback" element={<OAuthCallback />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/owners"
              element={
                <ProtectedRoute>
                  <OwnersPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/owners/:ownerId"
              element={
                <ProtectedRoute>
                  <OwnerDetailsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/pets/:petId"
              element={
                <ProtectedRoute>
                  <PetDetailsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/pets"
              element={
                <ProtectedRoute>
                  <PetsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/visits"
              element={
                <ProtectedRoute>
                  <VisitsPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
