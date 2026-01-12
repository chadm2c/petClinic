import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import PageLayout from "../components/PageLayout";
import Loading from "../components/Loading";
import GlassModal from "../components/GlassModal";
import PetForm from "../forms/PetForm";
import { PetDto, OwnerDto } from "../types/aggregation";
import { apiFetch } from "../api/apiClient";

interface PetWithOwner {
  id: number;
  name: string;
  type: string;
  birthDate: string;
  ownerId: number;
  owner: OwnerDto;
}

export default function PetsPage() {
  const [pets, setPets] = useState<PetWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPet, setEditingPet] = useState<PetWithOwner | null>(null);
  const [selectedOwnerId, setSelectedOwnerId] = useState<number | null>(null);
  const [owners, setOwners] = useState<OwnerDto[]>([]);

  useEffect(() => {
    loadPetsAndOwners();
  }, []);

  const loadPetsAndOwners = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all pets and owners
      const [petsData, ownersData] = await Promise.all([
        apiFetch("/pets"),
        apiFetch("/owners"),
      ]);

      setOwners(ownersData);

      // Combine pets with their owner information
      const petsWithOwners: PetWithOwner[] = petsData.map((pet: PetDto) => {
        const owner = ownersData.find((o: OwnerDto) => o.id === pet.ownerId);
        return {
          ...pet,
          owner: owner || {
            id: pet.ownerId,
            firstName: "Unknown",
            lastName: "Owner",
            email: "",
            phone: "",
            address: "",
            city: "",
          },
        };
      });

      setPets(petsWithOwners);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    setShowCreateModal(false);
    setSelectedOwnerId(null);
    loadPetsAndOwners();
  };

  const handleEditSuccess = () => {
    setEditingPet(null);
    loadPetsAndOwners();
  };

  const handleDelete = async (petId: number) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this pet? This will also delete all associated visits.",
      )
    ) {
      return;
    }

    try {
      await apiFetch(`/pets/${petId}`, { method: "DELETE" });
      loadPetsAndOwners();
    } catch (err: any) {
      alert("Error deleting pet: " + err.message);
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

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      return age - 1;
    }
    return age;
  };

  const filteredPets = pets.filter((pet) => {
    const matchesSearch =
      pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner.lastName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      !filterType || pet.type.toLowerCase().includes(filterType.toLowerCase());

    return matchesSearch && matchesType;
  });

  const petTypes = Array.from(new Set(pets.map((pet) => pet.type))).sort();

  if (loading) {
    return (
      <Navigation>
        <Loading message="Loading pets..." />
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
              Error Loading Pets
            </h2>
            <p className="text-white/70 mb-4">{error}</p>
            <button onClick={loadPetsAndOwners} className="btn-primary">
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
        title="All Pets"
        subtitle={`Managing ${pets.length} pets`}
        actions={
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <span>🐾</span>
            <span>Add New Pet</span>
          </button>
        }
      >
        <div className="space-y-6">
          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search pets by name, type, or owner..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <span className="absolute right-3 top-3.5 text-white/50">🔍</span>
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              <option value="">All Types</option>
              {petTypes.map((type) => (
                <option key={type} value={type} className="bg-gray-800">
                  {type}
                </option>
              ))}
            </select>

            {(searchTerm || filterType) && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterType("");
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
              <div className="text-2xl font-bold text-white">{pets.length}</div>
              <div className="text-white/70">Total Pets</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {filteredPets.length}
              </div>
              <div className="text-white/70">
                {searchTerm || filterType ? "Filtered" : "Displayed"}
              </div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {petTypes.length}
              </div>
              <div className="text-white/70">Pet Types</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-white">
                {Array.from(new Set(pets.map((p) => p.ownerId))).length}
              </div>
              <div className="text-white/70">Unique Owners</div>
            </div>
          </div>

          {/* Pets List */}
          {filteredPets.length > 0 ? (
            <div className="grid gap-4">
              {filteredPets.map((pet) => (
                <div key={pet.id} className="glass-card p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <Link
                          to={`/pets/${pet.id}`}
                          className="text-xl font-bold text-white hover:text-blue-300 transition-colors"
                        >
                          {pet.name}
                        </Link>
                        <span className="px-2 py-1 bg-blue-500/20 text-blue-100 rounded-full text-xs font-medium">
                          {pet.type}
                        </span>
                        <span className="px-2 py-1 bg-purple-500/20 text-purple-100 rounded-full text-xs font-medium">
                          {calculateAge(pet.birthDate)} years old
                        </span>
                        <span className="px-2 py-1 bg-white/20 rounded-full text-xs text-white">
                          ID: {pet.id}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white/80">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span>🎂</span>
                            <span>Born: {formatDate(pet.birthDate)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span>👤</span>
                            <Link
                              to={`/owners/${pet.owner.id}`}
                              className="text-blue-100 hover:text-white transition-colors font-medium"
                            >
                              {pet.owner.firstName} {pet.owner.lastName}
                            </Link>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span>📧</span>
                            <span className="text-white font-medium">
                              {pet.owner.email}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span>📱</span>
                            <span className="text-white font-medium">
                              {pet.owner.phone}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <Link
                        to={`/pets/${pet.id}`}
                        className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                        title="View Pet Details"
                      >
                        👁️
                      </Link>
                      <button
                        onClick={() => setEditingPet(pet)}
                        className="px-3 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 rounded-lg transition-colors"
                        title="Edit Pet"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(pet.id)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                        title="Delete Pet"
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
              {searchTerm || filterType ? (
                <>
                  <div className="text-4xl mb-4">🔍</div>
                  <p className="text-white/70 text-lg">
                    No pets found matching your filters
                  </p>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setFilterType("");
                    }}
                    className="mt-4 text-blue-300 hover:text-blue-200"
                  >
                    Clear filters
                  </button>
                </>
              ) : (
                <>
                  <div className="text-4xl mb-4">🐾</div>
                  <p className="text-white/70 text-lg mb-4">
                    No pets registered yet
                  </p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary"
                  >
                    Add First Pet
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Create Pet Modal */}
        <GlassModal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedOwnerId(null);
          }}
          title="Add New Pet"
          size="large"
        >
          <div className="space-y-4">
            {!selectedOwnerId ? (
              <div>
                <h4 className="text-white font-medium mb-3">Select Owner:</h4>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {owners.map((owner) => (
                    <button
                      key={owner.id}
                      onClick={() => setSelectedOwnerId(owner.id)}
                      className="w-full text-left p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <div className="text-white font-medium">
                        {owner.firstName} {owner.lastName}
                      </div>
                      <div className="text-white/70 text-sm">
                        {owner.email} • {owner.city}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <PetForm
                ownerId={selectedOwnerId}
                onSuccess={handleCreateSuccess}
              />
            )}
          </div>
        </GlassModal>

        {/* Edit Pet Modal */}
        <GlassModal
          isOpen={!!editingPet}
          onClose={() => setEditingPet(null)}
          title="Edit Pet"
        >
          {editingPet && (
            <PetForm
              ownerId={editingPet.ownerId}
              pet={editingPet}
              onSuccess={handleEditSuccess}
            />
          )}
        </GlassModal>
      </PageLayout>
    </Navigation>
  );
}
