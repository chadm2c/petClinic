import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../components/Navigation";
import PageLayout from "../components/PageLayout";
import Loading from "../components/Loading";
import GlassModal from "../components/GlassModal";
import VisitForm from "../forms/VisitForm";
import PetForm from "../forms/PetForm";
import { fetchPetDetails } from "../api/aggregationApi";
import { PetDetailsDto, VisitDto } from "../types/aggregation";
import { apiFetch } from "../api/apiClient";

export default function PetDetailsPage() {
  const { petId } = useParams();
  const [data, setData] = useState<PetDetailsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddVisitModal, setShowAddVisitModal] = useState(false);
  const [showEditPetModal, setShowEditPetModal] = useState(false);
  const [editingVisit, setEditingVisit] = useState<VisitDto | null>(null);

  useEffect(() => {
    if (!petId) return;
    loadPetDetails();
  }, [petId]);

  const loadPetDetails = async () => {
    if (!petId) return;

    try {
      setLoading(true);
      setError(null);
      const petData = await fetchPetDetails(Number(petId));

      let visitsForPet = petData.visits || [];
      if (!visitsForPet || visitsForPet.length === 0) {
        const allVisits = await apiFetch("/visits");
        visitsForPet = (allVisits || []).filter(
          (v: any) => v.petId === Number(petId),
        ).map((v: any) => ({ id: v.id, visitDate: v.visitDate, description: v.description }));
      }

      setData({ ...petData, visits: visitsForPet });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVisitSuccess = () => {
    setShowAddVisitModal(false);
    loadPetDetails();
  };

  const handleEditPetSuccess = () => {
    setShowEditPetModal(false);
    loadPetDetails();
  };

  const handleEditVisitSuccess = () => {
    setEditingVisit(null);
    loadPetDetails();
  };

  const handleDeleteVisit = async (visitId: number) => {
    if (!window.confirm("Are you sure you want to delete this visit record?")) {
      return;
    }

    try {
      await apiFetch(`/visits/${visitId}`, { method: "DELETE" });
      loadPetDetails();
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

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    const ageInMs = today.getTime() - birth.getTime();
    const ageInYears = Math.floor(ageInMs / (1000 * 60 * 60 * 24 * 365.25));
    const ageInMonths = Math.floor(
      (ageInMs % (1000 * 60 * 60 * 24 * 365.25)) /
        (1000 * 60 * 60 * 24 * 30.44),
    );

    if (ageInYears > 0) {
      return `${ageInYears} year${ageInYears > 1 ? "s" : ""}${ageInMonths > 0 ? `, ${ageInMonths} month${ageInMonths > 1 ? "s" : ""}` : ""}`;
    } else {
      return `${ageInMonths} month${ageInMonths > 1 ? "s" : ""}`;
    }
  };

  const isRecentVisit = (visitDate: string) => {
    const visit = new Date(visitDate);
    const today = new Date();
    const diffTime = today.getTime() - visit.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // Recent if within 30 days
  };

  const getNextVisitSuggestion = () => {
    if (!data || !data.visits.length) return null;

    const sortedVisits = [...data.visits].sort(
      (a, b) =>
        new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime(),
    );

    const lastVisit = new Date(sortedVisits[0].visitDate);
    const sixMonthsFromLastVisit = new Date(lastVisit);
    sixMonthsFromLastVisit.setMonth(lastVisit.getMonth() + 6);

    const today = new Date();
    if (sixMonthsFromLastVisit <= today) {
      return "Due for checkup";
    } else {
      return `Next checkup suggested: ${formatDateShort(sixMonthsFromLastVisit.toISOString())}`;
    }
  };

  if (loading) {
    return (
      <Navigation>
        <Loading message="Loading pet details..." />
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
              Error Loading Pet
            </h2>
            <p className="text-white/70 mb-4">{error}</p>
            <div className="space-x-4">
              <button onClick={loadPetDetails} className="btn-primary">
                Retry
              </button>
              <Link
                to="/pets"
                className="px-4 py-2 text-white/70 hover:text-white"
              >
                Back to Pets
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
            <h2 className="text-xl font-bold text-white mb-2">Pet Not Found</h2>
            <p className="text-white/70 mb-4">
              The requested pet could not be found.
            </p>
            <Link to="/pets" className="btn-primary">
              Back to Pets
            </Link>
          </div>
        </div>
      </Navigation>
    );
  }

  return (
    <Navigation>
      <PageLayout
        title={`${data.name} (${data.type})`}
        subtitle={`Pet ID: ${data.id} • Age: ${calculateAge(data.birthDate)}`}
        actions={
          <div className="flex space-x-3">
            <button
              onClick={() => setShowAddVisitModal(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <span>📋</span>
              <span>Add Visit</span>
            </button>
            <button
              onClick={() => setShowEditPetModal(true)}
              className="px-4 py-2 rounded-xl font-semibold text-yellow-300 border border-yellow-400/30 bg-yellow-500/10 hover:bg-yellow-500/20 transition-all"
            >
              ✏️ Edit Pet
            </button>
            <Link
              to="/pets"
              className="px-4 py-2 rounded-xl font-semibold text-white/70 hover:text-white border border-white/20 hover:border-white/30 transition-all"
            >
              ← Back to Pets
            </Link>
          </div>
        }
      >
        <div className="space-y-8">
          {/* Pet Information */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="mr-2">🐕</span>
              Pet Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Full Name
                  </label>
                  <p className="text-white text-lg font-semibold">
                    {data.name}
                  </p>
                </div>

                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Type/Breed
                  </label>
                  <p className="text-white flex items-center">
                    <span className="mr-2">🏷️</span>
                    {data.type}
                  </p>
                </div>

                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Birth Date
                  </label>
                  <p className="text-white flex items-center">
                    <span className="mr-2">🎂</span>
                    {formatDate(data.birthDate)}
                  </p>
                </div>

                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Age
                  </label>
                  <p className="text-white flex items-center">
                    <span className="mr-2">⏰</span>
                    {calculateAge(data.birthDate)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Owner
                  </label>
                  <Link
                    to={`/owners/${data.owner.id}`}
                    className="text-blue-100 hover:text-white transition-colors font-medium flex items-center"
                  >
                    <span className="mr-2">👤</span>
                    {data.owner.firstName} {data.owner.lastName}
                  </Link>
                </div>

                <div>
                  <label className="block text-white/70 text-sm font-medium mb-1">
                    Owner Contact
                  </label>
                  <div className="space-y-2">
                    <p className="text-white flex items-center">
                      <span className="mr-2">📧</span>
                      <a
                        href={`mailto:${data.owner.email}`}
                        className="text-blue-100 hover:text-white font-medium"
                      >
                        {data.owner.email}
                      </a>
                    </p>
                    <p className="text-white flex items-center">
                      <span className="mr-2">📱</span>
                      <a
                        href={`tel:${data.owner.phone}`}
                        className="text-blue-100 hover:text-white font-medium"
                      >
                        {data.owner.phone}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="bg-white/10 p-4 rounded-lg">
                  <h4 className="font-semibold text-white mb-3">
                    Health Summary
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {data.visits.length}
                      </div>
                      <div className="text-white/70 text-sm">Total Visits</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {
                          data.visits.filter((v) => isRecentVisit(v.visitDate))
                            .length
                        }
                      </div>
                      <div className="text-white/70 text-sm">Recent Visits</div>
                    </div>
                  </div>
                  {getNextVisitSuggestion() && (
                    <div className="mt-3 text-center">
                      <p className="text-white/80 text-sm">
                        {getNextVisitSuggestion()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Visit History */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center">
                <span className="mr-2">📋</span>
                Visit History ({data.visits.length})
              </h3>
              <button
                onClick={() => setShowAddVisitModal(true)}
                className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg transition-colors flex items-center space-x-2"
              >
                <span>➕</span>
                <span>Add Visit</span>
              </button>
            </div>

            {data.visits.length > 0 ? (
              <div className="space-y-4">
                {data.visits
                  .sort(
                    (a, b) =>
                      new Date(b.visitDate).getTime() -
                      new Date(a.visitDate).getTime(),
                  )
                  .map((visit, index) => (
                    <div
                      key={visit.id}
                      className={`bg-white/10 p-4 rounded-lg ${
                        isRecentVisit(visit.visitDate)
                          ? "ring-2 ring-green-400/30"
                          : ""
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-lg font-bold text-white">
                              Visit #{visit.id}
                            </span>
                            {index === 0 && (
                              <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs">
                                Latest
                              </span>
                            )}
                            {isRecentVisit(visit.visitDate) && (
                              <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs">
                                Recent
                              </span>
                            )}
                            <span className="px-2 py-1 bg-white/20 rounded-full text-xs text-white">
                              {formatDateShort(visit.visitDate)}
                            </span>
                          </div>

                          <div className="text-white/80">
                            <p className="leading-relaxed">
                              {visit.description}
                            </p>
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
                            onClick={() => handleDeleteVisit(visit.id)}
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
                <div className="text-4xl mb-4">📋</div>
                <p className="text-white/70 text-lg mb-4">
                  No visits recorded yet
                </p>
                <button
                  onClick={() => setShowAddVisitModal(true)}
                  className="btn-primary"
                >
                  Record First Visit
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add Visit Modal */}
        <GlassModal
          isOpen={showAddVisitModal}
          onClose={() => setShowAddVisitModal(false)}
          title={`Schedule Visit for ${data.name}`}
          size="large"
        >
          <VisitForm petId={data.id} onSuccess={handleAddVisitSuccess} />
        </GlassModal>

        {/* Edit Pet Modal */}
        <GlassModal
          isOpen={showEditPetModal}
          onClose={() => setShowEditPetModal(false)}
          title={`Edit ${data.name}'s Information`}
          size="large"
        >
          <PetForm
            ownerId={data.owner.id}
            pet={data}
            onSuccess={handleEditPetSuccess}
          />
        </GlassModal>

        {/* Edit Visit Modal */}
        <GlassModal
          isOpen={!!editingVisit}
          onClose={() => setEditingVisit(null)}
          title="Edit Visit Record"
          size="large"
        >
          {editingVisit && (
            <VisitForm
              petId={data.id}
              visit={editingVisit}
              onSuccess={handleEditVisitSuccess}
            />
          )}
        </GlassModal>
      </PageLayout>
    </Navigation>
  );
}
