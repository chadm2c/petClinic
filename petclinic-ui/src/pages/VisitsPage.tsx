import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import PageLayout from "../components/PageLayout";
import Loading from "../components/Loading";
import GlassModal from "../components/GlassModal";
import VisitForm from "../forms/VisitForm";
import { VisitDto, PetDto, OwnerDto } from "../types/aggregation";
import { apiFetch } from "../api/apiClient";

interface VisitWithDetails {
  id: number;
  visitDate: string;
  description: string;
  petId: number;
  pet: PetDto;
  owner: OwnerDto;
}

export default function VisitsPage() {
  const [visits, setVisits] = useState<VisitWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingVisit, setEditingVisit] = useState<VisitWithDetails | null>(
    null,
  );
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
  const [pets, setPets] = useState<PetDto[]>([]);
  const [owners, setOwners] = useState<OwnerDto[]>([]);

  useEffect(() => {
    loadVisitsAndRelatedData();
  }, []);

  const loadVisitsAndRelatedData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all visits, pets, and owners
      const [visitsData, petsData, ownersData] = await Promise.all([
        apiFetch("/visits"),
        apiFetch("/pets"),
        apiFetch("/owners"),
      ]);

      setPets(petsData);
      setOwners(ownersData);

      // Combine visits with their pet and owner information
      const visitsWithDetails: VisitWithDetails[] = visitsData.map(
        (visit: VisitDto & { petId: number }) => {
          const pet = petsData.find((p: PetDto) => p.id === visit.petId);
          const owner = pet
            ? ownersData.find((o: OwnerDto) => o.id === pet.ownerId)
            : null;

          return {
            ...visit,
            pet: pet || {
              id: visit.petId,
              name: "Unknown Pet",
              type: "Unknown",
              birthDate: "",
              ownerId: 0,
            },
            owner: owner || {
              id: 0,
              firstName: "Unknown",
              lastName: "Owner",
              email: "",
              phone: "",
              address: "",
              city: "",
            },
          };
        },
      );

      // Sort by visit date (most recent first)
      visitsWithDetails.sort(
        (a, b) =>
          new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime(),
      );
      setVisits(visitsWithDetails);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    setSelectedPetId(null);
    loadVisitsAndRelatedData();
  };

  const handleEditSuccess = () => {
    setEditingVisit(null);
    loadVisitsAndRelatedData();
  };

  const handleDelete = async (visitId: number) => {
    if (!window.confirm("Are you sure you want to delete this visit record?")) {
      return;
    }

    try {
      await apiFetch(`/visits/${visitId}`, { method: "DELETE" });
      loadVisitsAndRelatedData();
    } catch (err: any) {
      alert("Error deleting visit: " + err.message);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateShort = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isRecentVisit = (visitDate: string) => {
    const visit = new Date(visitDate);
    const today = new Date();
    const diffTime = today.getTime() - visit.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  const filteredVisits = visits.filter((visit) => {
    const matchesSearch =
      visit.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.pet.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.owner.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.owner.lastName.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesDate = true;
    if (dateFilter) {
      const visitDate = new Date(visit.visitDate);
      const filterDate = new Date(dateFilter);
      matchesDate = visitDate.toDateString() === filterDate.toDateString();
    }

    return matchesSearch && matchesDate;
  });

  // Get pets with owner info for the create modal
  const petsWithOwners = pets.map((pet) => {
    const owner = owners.find((o) => o.id === pet.ownerId);
    return {
      ...pet,
      owner: owner || {
        id: 0,
        firstName: "Unknown",
        lastName: "Owner",
        email: "",
        phone: "",
        address: "",
        city: "",
      },
    };
  });

  if (loading) {
    return (
      <Navigation>
        <Loading message="Loading visits..." />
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
              Error Loading Visits
            </h2>
            <p className="text-white/70 mb-4">{error}</p>
            <button onClick={loadVisitsAndRelatedData} className="btn-primary">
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
        title="All Visits"
        subtitle={`Managing ${visits.length} visit records`}
        actions={
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <span>📋</span>
            <span>Schedule Visit</span>
          </button>
        }
      >
        <div className="space-y-6">
          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search visits by description, pet name, or owner..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <span className="absolute right-3 top-3.5 text-white/50">🔍</span>
            </div>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            />

            {(searchTerm || dateFilter) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setDateFilter("");
                }}
                className="px-4 py-3 text-white/70 hover:text-white transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {visits.length}
              </div>
              <div className="text-white/70">Total Visits</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {filteredVisits.length}
              </div>
              <div className="text-white/70">
                {searchTerm || dateFilter ? "Filtered" : "Displayed"}
              </div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {visits.filter((v) => isRecentVisit(v.visitDate)).length}
              </div>
              <div className="text-white/70">Recent (7 days)</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {Array.from(new Set(visits.map((v) => v.petId))).length}
              </div>
              <div className="text-white/70">Unique Pets</div>
            </div>
          </div>

          {/* Visits List */}
          {filteredVisits.length > 0 ? (
            <div className="grid gap-4">
              {filteredVisits.map((visit) => (
                <div
                  key={visit.id}
                  className={`glass-card p-6 ${isRecentVisit(visit.visitDate) ? "ring-2 ring-green-400/30" : ""}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="text-lg font-bold text-white">
                          Visit #{visit.id}
                        </div>
                        {isRecentVisit(visit.visitDate) && (
                          <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs">
                            Recent
                          </span>
                        )}
                        <span className="px-2 py-1 bg-white/20 rounded-full text-xs text-white">
                          {formatDateShort(visit.visitDate)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span>🐕</span>
                            <Link
                              to={`/pets/${visit.pet.id}`}
                              className="text-blue-100 hover:text-white transition-colors font-medium"
                            >
                              {visit.pet.name} ({visit.pet.type})
                            </Link>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span>👤</span>
                            <Link
                              to={`/owners/${visit.owner.id}`}
                              className="text-blue-100 hover:text-white transition-colors font-medium"
                            >
                              {visit.owner.firstName} {visit.owner.lastName}
                            </Link>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span>📧</span>
                            <span className="text-white/80">
                              {visit.owner.email}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span>📱</span>
                            <span className="text-white/80">
                              {visit.owner.phone}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white/10 p-4 rounded-lg">
                        <h4 className="text-white font-medium mb-2 flex items-center">
                          <span className="mr-2">📝</span>
                          Visit Notes:
                        </h4>
                        <p className="text-white/80">{visit.description}</p>
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => setEditingVisit(visit)}
                        className="px-3 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 rounded-lg transition-colors"
                        title="Edit Visit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(visit.id)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                        title="Delete Visit"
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
              {searchTerm || dateFilter ? (
                <>
                  <div className="text-4xl mb-4">🔍</div>
                  <p className="text-white/70 text-lg">
                    No visits found matching your filters
                  </p>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setDateFilter("");
                    }}
                    className="mt-4 text-blue-300 hover:text-blue-200"
                  >
                    Clear filters
                  </button>
                </>
              ) : (
                <>
                  <div className="text-4xl mb-4">📋</div>
                  <p className="text-white/70 text-lg mb-4">
                    No visits scheduled yet
                  </p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary"
                  >
                    Schedule First Visit
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Create Visit Modal */}
        <GlassModal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedPetId(null);
          }}
          title="Schedule New Visit"
          size="large"
        >
          <div className="space-y-4">
            {!selectedPetId ? (
              <div>
                <h4 className="text-white font-medium mb-3">Select Pet:</h4>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {petsWithOwners.map((pet) => (
                    <button
                      key={pet.id}
                      onClick={() => setSelectedPetId(pet.id)}
                      className="w-full text-left p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <div className="text-white font-medium">
                        {pet.name} ({pet.type})
                      </div>
                      <div className="text-white/70 text-sm">
                        Owner: {pet.owner.firstName} {pet.owner.lastName} •{" "}
                        {pet.owner.email}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <VisitForm
                petId={selectedPetId}
                onSuccess={handleCreateSuccess}
              />
            )}
          </div>
        </GlassModal>

        {/* Edit Visit Modal */}
        <GlassModal
          isOpen={!!editingVisit}
          onClose={() => setEditingVisit(null)}
          title="Edit Visit"
        >
          {editingVisit && (
            <VisitForm
              petId={editingVisit.petId}
              visit={editingVisit}
              onSuccess={handleEditSuccess}
            />
          )}
        </GlassModal>
      </PageLayout>
    </Navigation>
  );
}
