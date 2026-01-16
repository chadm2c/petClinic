import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import PageLayout from "../components/PageLayout";
import Loading from "../components/Loading";
import GlassModal from "../components/GlassModal";
import PetForm from "../forms/PetForm";
import VisitForm from "../forms/VisitForm";
import { fetchOwnerDetails } from "../api/aggregationApi";
import { OwnerDetailsDto, PetDto } from "../types/aggregation";
import { apiFetch } from "../api/apiClient";

export default function OwnerDetailsPage() {
  const { ownerId } = useParams();
  const [data, setData] = useState<OwnerDetailsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [showAddVisitModal, setShowAddVisitModal] = useState(false);
  const [selectedPetForVisit, setSelectedPetForVisit] = useState<PetDto | null>(
    null,
  );

  useEffect(() => {
    if (!ownerId) return;
    loadOwnerDetails();
  }, [ownerId]);

  const loadOwnerDetails = async () => {
    if (!ownerId) return;

    try {
      setLoading(true);
      setError(null);
      const ownerData = await fetchOwnerDetails(Number(ownerId));
      setData(ownerData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPetSuccess = () => {
    setShowAddPetModal(false);
    loadOwnerDetails();
  };

  const handleAddVisitSuccess = () => {
    setShowAddVisitModal(false);
    setSelectedPetForVisit(null);
    loadOwnerDetails();
  };

  const handleDeletePet = async (petId: number) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this pet? This will also delete all associated visits.",
      )
    ) {
      return;
    }

    try {
      await apiFetch(`/pets/${petId}`, { method: "DELETE" });
      loadOwnerDetails();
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

  if (loading) {
    return (
      <Navigation>
        <Loading message="Loading owner details..." />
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
              Error Loading Owner
            </h2>
            <p className="text-white/70 mb-4">{error}</p>
            <div className="space-x-4">
              <button onClick={loadOwnerDetails} className="btn-primary">
                Retry
              </button>
              <Link
                to="/owners"
                className="px-4 py-2 text-white/70 hover:text-white"
              >
                Back to Owners
              </Link>
            </div>
          </div>
        </div>
      </Navigation>
    );
  }

  if (!data) {
    return (
      <Navigation>
        <div className="p-6">
          <div className="glass p-6 text-center">
            <div className="text-4xl mb-4">🚫</div>
            <h2 className="text-xl font-bold text-white mb-2">
              Owner Not Found
            </h2>
            <p className="text-white/70 mb-4">
              The requested owner could not be found.
            </p>
            <Link to="/owners" className="btn-primary">
              Back to Owners
            </Link>
          </div>
        </div>
      </Navigation>
    );
  }

  return (
    <Navigation>
      <PageLayout
        title={`${data.firstName} ${data.lastName}`}
        subtitle={`Owner ID: ${data.id}`}
        actions={
          <div className="flex space-x-3">
            <button
              onClick={() => setShowAddPetModal(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <span>🐾</span>
              <span>Add Pet</span>
            </button>
            <Link
              to="/owners"
              className="px-4 py-2 rounded-xl font-semibold text-white/70 hover:text-white border border-white/20 hover:border-white/30 transition-all"
            >
              ← Back to Owners
            </Link>
          </div>
        }
      >
        <div className="space-y-8">
          {/* Owner Information */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="mr-2">👤</span>
              Owner Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Full Name
                  </label>
                  <p className="text-white text-lg font-semibold">
                    {data.firstName} {data.lastName}
                  </p>
                </div>

                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Email Address
                  </label>
                  <p className="text-white flex items-center">
                    <span className="mr-2">📧</span>
                    <a
                      href={`mailto:${data.email}`}
                      className="text-blue-100 hover:text-white transition-colors font-medium"
                    >
                      {data.email}
                    </a>
                  </p>
                </div>

                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Phone Number
                  </label>
                  <p className="text-white flex items-center">
                    <span className="mr-2">📱</span>
                    <a
                      href={`tel:${data.phone}`}
                      className="text-blue-100 hover:text-white transition-colors font-medium"
                    >
                      {data.phone}
                    </a>
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Address
                  </label>
                  <p className="text-white flex items-start">
                    <span className="mr-2 mt-1">📍</span>
                    <span>
                      {data.address}
                      <br />
                      {data.city}
                    </span>
                  </p>
                </div>

                <div className="bg-white/10 p-4 rounded-lg">
                  <h4 className="font-semibold text-white mb-2">Quick Stats</h4>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {data.pets.length}
                      </div>
                      <div className="text-white/70 text-sm">Pets</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {data.pets.length > 0 ? "Yes" : "No"}
                      </div>
                      <div className="text-white/70 text-sm">Has Pets</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pets Section */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center">
                <span className="mr-2">🐕</span>
                Pets ({data.pets.length})
              </h3>
              <button
                onClick={() => setShowAddPetModal(true)}
                className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg transition-colors flex items-center space-x-2"
              >
                <span>➕</span>
                <span>Add Pet</span>
              </button>
            </div>

            {data.pets.length > 0 ? (
              <div className="grid gap-4">
                {data.pets.map((pet) => (
                  <div key={pet.id} className="bg-white/10 p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Link
                            to={`/pets/${pet.id}`}
                            className="text-lg font-bold text-white hover:text-blue-300 transition-colors"
                          >
                            {pet.name}
                          </Link>
                          <span className="px-2 py-1 bg-blue-500/20 text-blue-100 rounded-full text-xs font-medium">
                            {pet.type}
                          </span>
                          <span className="px-2 py-1 bg-purple-500/20 text-purple-100 rounded-full text-xs font-medium">
                            {calculateAge(pet.birthDate)} years old
                          </span>
                        </div>

                        <div className="text-white text-sm space-y-1 font-medium">
                          <p className="flex items-center">
                            <span className="mr-2">🎂</span>
                            Born: {formatDate(pet.birthDate)}
                          </p>
                          <p className="flex items-center">
                            <span className="mr-2">🐾</span>
                            Type: {pet.type}
                          </p>
                        </div>
                      </div>

                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => {
                            setSelectedPetForVisit(pet);
                            setShowAddVisitModal(true);
                          }}
                          className="px-3 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg transition-colors"
                          title="Schedule Visit"
                        >
                          📋
                        </button>
                        <Link
                          to={`/pets/${pet.id}`}
                          className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                          title="View Pet Details"
                        >
                          👁️
                        </Link>
                        <button
                          onClick={() => handleDeletePet(pet.id)}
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
                <div className="text-4xl mb-4">🐾</div>
                <p className="text-white/70 text-lg mb-4">
                  No pets registered yet
                </p>
                <button
                  onClick={() => setShowAddPetModal(true)}
                  className="btn-primary"
                >
                  Add First Pet
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add Pet Modal */}
        <GlassModal
          isOpen={showAddPetModal}
          onClose={() => setShowAddPetModal(false)}
          title="Add New Pet"
          size="large"
        >
          <PetForm ownerId={data.id} onSuccess={handleAddPetSuccess} />
        </GlassModal>

        {/* Add Visit Modal */}
        <GlassModal
          isOpen={showAddVisitModal}
          onClose={() => {
            setShowAddVisitModal(false);
            setSelectedPetForVisit(null);
          }}
          title={
            selectedPetForVisit
              ? `Schedule Visit for ${selectedPetForVisit.name}`
              : "Schedule Visit"
          }
          size="large"
        >
          {selectedPetForVisit && (
            <VisitForm
              petId={selectedPetForVisit.id}
              onSuccess={handleAddVisitSuccess}
            />
          )}
        </GlassModal>
      </PageLayout>
    </Navigation>
  );
}
