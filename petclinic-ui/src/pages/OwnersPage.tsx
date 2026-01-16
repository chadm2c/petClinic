import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import PageLayout from "../components/PageLayout";
import Loading from "../components/Loading";
import GlassModal from "../components/GlassModal";
import OwnerForm from "../forms/OwnerForm";
import { OwnerDto } from "../types/aggregation";
import { apiFetch } from "../api/apiClient";

export default function OwnersPage() {
  const [owners, setOwners] = useState<OwnerDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingOwner, setEditingOwner] = useState<OwnerDto | null>(null);

  useEffect(() => {
    loadOwners();
  }, []);

  const loadOwners = async () => {
    try {
      setLoading(true);
      setError(null);
      const data: OwnerDto[] = await apiFetch("/owners");
      setOwners(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    loadOwners();
  };

  const handleEditSuccess = () => {
    setEditingOwner(null);
    loadOwners();
  };

  const handleDelete = async (ownerId: number) => {
    if (!window.confirm("Are you sure you want to delete this owner?")) {
      return;
    }

    try {
      await apiFetch(`/owners/${ownerId}`, { method: "DELETE" });
      loadOwners();
    } catch (err: any) {
      alert("Error deleting owner: " + err.message);
    }
  };

  const filteredOwners = owners.filter(
    (owner) =>
      owner.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      owner.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      owner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      owner.city.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <Navigation>
        <Loading message="Loading owners..." />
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
              Error Loading Owners
            </h2>
            <p className="text-white/70 mb-4">{error}</p>
            <button onClick={loadOwners} className="btn-primary">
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
        title="Pet Owners"
        subtitle={`Managing ${owners.length} owners`}
        actions={
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <span>➕</span>
            <span>Add New Owner</span>
          </button>
        }
      >
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search owners by name, email, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <span className="absolute right-3 top-3.5 text-white/50">🔍</span>
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="px-4 py-3 text-white/70 hover:text-white transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {owners.length}
              </div>
              <div className="text-white/70">Total Owners</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {filteredOwners.length}
              </div>
              <div className="text-white/70">
                {searchTerm ? "Search Results" : "Displayed"}
              </div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {new Set(owners.map((o) => o.city)).size}
              </div>
              <div className="text-white/70">Cities</div>
            </div>
          </div>

          {/* Owners List */}
          {filteredOwners.length > 0 ? (
            <div className="grid gap-4">
              {filteredOwners.map((owner) => (
                <div key={owner.id} className="glass-card p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <Link
                          to={`/owners/${owner.id}`}
                          className="text-xl font-bold text-white hover:text-blue-300 transition-colors"
                        >
                          {owner.firstName} {owner.lastName}
                        </Link>
                        <span className="px-2 py-1 bg-white/20 rounded-full text-xs text-white">
                          ID: {owner.id}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white/80">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span>📧</span>
                            <span>{owner.email}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span>📱</span>
                            <span>{owner.phone}</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span>📍</span>
                            <span>{owner.address}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span>🏙️</span>
                            <span>{owner.city}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <Link
                        to={`/owners/${owner.id}`}
                        className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                        title="View Details"
                      >
                        👁️
                      </Link>
                      <button
                        onClick={() => setEditingOwner(owner)}
                        className="px-3 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 rounded-lg transition-colors"
                        title="Edit Owner"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(owner.id)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                        title="Delete Owner"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              {searchTerm ? (
                <>
                  <div className="text-4xl mb-4">🔍</div>
                  <p className="text-white/70 text-lg">
                    No owners found matching "{searchTerm}"
                  </p>
                  <button
                    onClick={() => setSearchTerm("")}
                    className="mt-4 text-blue-300 hover:text-blue-200"
                  >
                    Clear search
                  </button>
                </>
              ) : (
                <>
                  <div className="text-4xl mb-4">👥</div>
                  <p className="text-white/70 text-lg mb-4">
                    No owners registered yet
                  </p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary"
                  >
                    Add First Owner
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Create Owner Modal */}
        <GlassModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Add New Owner"
          size="large"
        >
          <OwnerForm onSuccess={handleCreateSuccess} />
        </GlassModal>

        {/* Edit Owner Modal */}
        <GlassModal
          isOpen={!!editingOwner}
          onClose={() => setEditingOwner(null)}
          title="Edit Owner"
          size="large"
        >
          {editingOwner && (
            <OwnerForm owner={editingOwner} onSuccess={handleEditSuccess} />
          )}
        </GlassModal>
      </PageLayout>
    </Navigation>
  );
}
