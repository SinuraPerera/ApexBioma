import React, { useState } from 'react';
import { ArrowRight, Camera, Save, Trash2, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { PET_CATEGORIES, type RegisteredPet } from '../data/petCareData';
import { Button, MetadataRow } from '../components/ui/Primitives';

export const PetRegistrationPage: React.FC = () => {
  const { t } = useI18n();
  const [pets, setPets] = useState<RegisteredPet[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingPet, setEditingPet] = useState<RegisteredPet | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    species: 'dogs',
    breed: '',
    age: '',
    weight: '',
    microchipId: '',
    medicalConditions: '',
    allergies: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPet: RegisteredPet = {
      id: Date.now().toString(),
      name: formData.name,
      species: formData.species,
      breed: formData.breed || undefined,
      age: Number(formData.age),
      weight: Number(formData.weight),
      microchipId: formData.microchipId || undefined,
      ownerId: 'current-user',
      registrationDate: new Date().toISOString(),
      medicalConditions: formData.medicalConditions ? formData.medicalConditions.split(',').map(s => s.trim()) : undefined,
      allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()) : undefined,
    };

    if (isEditing && editingPet) {
      setPets(pets.map(p => p.id === editingPet.id ? { ...newPet, id: editingPet.id } : p));
      setIsEditing(false);
      setEditingPet(null);
    } else {
      setPets([...pets, newPet]);
    }

    setFormData({
      name: '',
      species: 'dogs',
      breed: '',
      age: '',
      weight: '',
      microchipId: '',
      medicalConditions: '',
      allergies: '',
    });
  };

  const handleEdit = (pet: RegisteredPet) => {
    setEditingPet(pet);
    setIsEditing(true);
    setFormData({
      name: pet.name,
      species: pet.species,
      breed: pet.breed || '',
      age: pet.age.toString(),
      weight: pet.weight.toString(),
      microchipId: pet.microchipId || '',
      medicalConditions: pet.medicalConditions?.join(', ') || '',
      allergies: pet.allergies?.join(', ') || '',
    });
  };

  const handleDelete = (petId: string) => {
    if (confirm('Are you sure you want to delete this pet?')) {
      setPets(pets.filter(p => p.id !== petId));
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditingPet(null);
    setFormData({
      name: '',
      species: 'dogs',
      breed: '',
      age: '',
      weight: '',
      microchipId: '',
      medicalConditions: '',
      allergies: '',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaPet Care', 'Pet Registration', 'Digital ID System']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.petCare.registerPet}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          Register your pets to access health records, vaccination schedules, and emergency services.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Registration Form */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <h2 className="text-lg font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>
              {isEditing ? t.petCare.editPet : t.petCare.registerPet}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {t.petCare.petName}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {t.petCare.species}
                </label>
                <select
                  name="species"
                  value={formData.species}
                  onChange={handleInputChange}
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  {PET_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {t.petCare.breed}
                </label>
                <input
                  type="text"
                  name="breed"
                  value={formData.breed}
                  onChange={handleInputChange}
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                    {t.petCare.age}
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                    style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                    {t.petCare.weight}
                  </label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.1"
                    className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                    style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {t.petCare.microchipId}
                </label>
                <input
                  type="text"
                  name="microchipId"
                  value={formData.microchipId}
                  onChange={handleInputChange}
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {t.petCare.medicalConditions}
                </label>
                <textarea
                  name="medicalConditions"
                  value={formData.medicalConditions}
                  onChange={handleInputChange}
                  rows={2}
                  placeholder="Separate with commas"
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {t.petCare.allergies}
                </label>
                <textarea
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleInputChange}
                  rows={2}
                  placeholder="Separate with commas"
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" size="md">
                  <Save className="w-4 h-4" />
                  {isEditing ? t.petCare.savePet : t.petCare.registerPet}
                </Button>
                {isEditing && (
                  <Button type="button" variant="secondary" size="md" onClick={handleCancel}>
                    {t.common.cancel}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Registered Pets List */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>
            Your Pets ({pets.length})
          </h2>

          {pets.length === 0 ? (
            <div className="p-12 rounded-xl border text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
              <Plus className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
              <p className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                {t.petCare.noPetsRegistered}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {t.petCare.registerFirstPet}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pets.map((pet) => {
                const category = PET_CATEGORIES.find(c => c.id === pet.species);
                return (
                  <div
                    key={pet.id}
                    className="p-5 rounded-xl border card-gradient"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                          {category?.icon || '🐾'}
                        </div>
                        <div>
                          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{pet.name}</h3>
                          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            {category?.name} • {pet.age} years • {pet.weight}kg
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(pet)}
                          className="p-2 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(pet.id)}
                          className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                          style={{ color: '#ef4444' }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {pet.microchipId && (
                      <div className="mb-3 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                        Microchip: {pet.microchipId}
                      </div>
                    )}

                    <div className="space-y-2 text-sm">
                      {pet.medicalConditions && pet.medicalConditions.length > 0 && (
                        <div>
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                            {t.petCare.medicalConditions}:
                          </span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {' '}{pet.medicalConditions.join(', ')}
                          </span>
                        </div>
                      )}
                      {pet.allergies && pet.allergies.length > 0 && (
                        <div>
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                            {t.petCare.allergies}:
                          </span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {' '}{pet.allergies.join(', ')}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t flex justify-between items-center" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {t.petCare.registrationDate}: {new Date(pet.registrationDate).toLocaleDateString()}
                      </span>
                      <Link
                        to={`/pet-care/health-records/${pet.id}`}
                        className="text-sm font-medium"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {t.petCare.healthRecords} →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
