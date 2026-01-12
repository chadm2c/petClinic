import React, { useEffect, useState } from "react";
import Navigation from "../components/Navigation";
import PageLayout from "../components/PageLayout";
import Loading from "../components/Loading";
import { useAuth } from "../auth/AuthContext";
import { apiFetch } from "../api/apiClient";
import { Link } from "react-router-dom";

interface DashboardStats {
  totalOwners: number;
  totalPets: number;
  recentVisits: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);

        // Load dashboard stats from actual API endpoints
        const [ownersResponse, petsResponse] = await Promise.allSettled([
          apiFetch("/owners"),
          apiFetch("/pets"),
        ]);

        let totalOwners = 0;
        if (ownersResponse.status === "fulfilled") {
          totalOwners = Array.isArray(ownersResponse.value)
            ? ownersResponse.value.length
            : 0;
        }

        let totalPets = 0;
        if (petsResponse.status === "fulfilled") {
          totalPets = Array.isArray(petsResponse.value)
            ? petsResponse.value.length
            : 0;
        }

        setStats({
          totalOwners,
          totalPets,
          recentVisits: 0, // Not needed since we removed this card
        });
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <Navigation>
        <Loading message="Loading dashboard..." />
      </Navigation>
    );
  }

  if (error) {
    return (
      <Navigation>
        <div className="p-6">
          <div className="glass p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-white mb-2">
              Error Loading Dashboard
            </h2>
            <p className="text-white/70 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Retry
            </button>
          </div>
        </div>
      </Navigation>
    );
  }

  return (
    <Navigation>
      <PageLayout
        title="Dashboard"
        subtitle={`Welcome back, ${user?.sub || "User"}!`}
      >
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 text-center">
              <div className="text-3xl mb-2">👥</div>
              <div className="text-2xl font-bold text-white">
                {stats?.totalOwners || 0}
              </div>
              <div className="text-white/70">Total Owners</div>
              <Link
                to="/owners"
                className="text-blue-100 hover:text-white text-sm mt-2 inline-block font-medium"
              >
                View all owners →
              </Link>
            </div>

            <div className="glass-card p-6 text-center">
              <div className="text-3xl mb-2">🐕</div>
              <div className="text-2xl font-bold text-white">
                {stats?.totalPets || 0}
              </div>
              <div className="text-white/70">Total Pets</div>
              <Link
                to="/pets"
                className="text-blue-100 hover:text-white text-sm mt-2 inline-block font-medium"
              >
                View all pets →
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/owners"
                className="flex items-center space-x-3 p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <span className="text-2xl">➕</span>
                <span className="text-white font-medium">Add New Owner</span>
              </Link>

              <Link
                to="/pets"
                className="flex items-center space-x-3 p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <span className="text-2xl">🐾</span>
                <span className="text-white font-medium">Register Pet</span>
              </Link>

              <Link
                to="/visits"
                className="flex items-center space-x-3 p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <span className="text-2xl">📝</span>
                <span className="text-white font-medium">Schedule Visit</span>
              </Link>
            </div>
          </div>
        </div>
      </PageLayout>
    </Navigation>
  );
}
