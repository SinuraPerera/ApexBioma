import React, { useState } from 'react';
import { MapPin, Phone, Clock, Star, Search, Navigation } from 'lucide-react';
import { useI18n } from '../i18n';
import { Button, MetadataRow } from '../components/ui/Primitives';

interface VetClinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  distance: number;
  rating: number;
  services: string[];
  isOpen: boolean;
  hours: string;
  emergency: boolean;
}

const MOCK_CLINICS: VetClinic[] = [
  {
    id: '1',
    name: 'City Vet Hospital',
    address: '123 Main Street, Colombo 03',
    phone: '+94 11 234 5678',
    distance: 1.2,
    rating: 4.8,
    services: ['Surgery', 'Dental', 'Emergency', 'Lab'],
    isOpen: true,
    hours: '24/7',
    emergency: true,
  },
  {
    id: '2',
    name: 'Pet Care Centre',
    address: '45 Hospital Road, Kandy',
    phone: '+94 81 234 5678',
    distance: 3.5,
    rating: 4.5,
    services: ['General', 'Vaccination', 'Grooming'],
    isOpen: true,
    hours: '8:00 AM - 8:00 PM',
    emergency: false,
  },
  {
    id: '3',
    name: 'Animal Wellness Clinic',
    address: '78 Wellness Ave, Gampaha',
    phone: '+94 33 234 5678',
    distance: 5.8,
    rating: 4.7,
    services: ['Dental', 'Surgery', 'Physiotherapy'],
    isOpen: false,
    hours: '9:00 AM - 6:00 PM',
    emergency: false,
  },
  {
    id: '4',
    name: 'Emergency Vet 24/7',
    address: '99 Emergency Lane, Colombo 05',
    phone: '+94 11 987 6543',
    distance: 2.1,
    rating: 4.9,
    services: ['Emergency', 'Critical Care', 'ICU'],
    isOpen: true,
    hours: '24/7',
    emergency: true,
  },
];

export const PetClinicsFinderPage: React.FC = () => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEmergency, setFilterEmergency] = useState(false);

  const filteredClinics = MOCK_CLINICS.filter((clinic) => {
    const matchesSearch = clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       clinic.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesEmergency = filterEmergency ? clinic.emergency : true;
    return matchesSearch && matchesEmergency;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaPet Care', 'Clinic Finder', 'Real-time Availability']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.petCare.findClinics}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          Find nearby veterinary clinics with ratings, services, and real-time availability.
        </p>
      </header>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search clinics by name or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg pl-10 pr-4 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
            style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          />
        </div>
        <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border cursor-pointer" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)' }}>
          <input
            type="checkbox"
            checked={filterEmergency}
            onChange={(e) => setFilterEmergency(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            Emergency Only
          </span>
        </label>
      </div>

      {/* Clinics List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredClinics.map((clinic) => (
          <div
            key={clinic.id}
            className="p-6 rounded-xl border card-gradient transition-all duration-300 hover:shadow-lg"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>
                      {clinic.name}
                    </h3>
                    {clinic.emergency && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: '#fecaca', color: '#991b1b' }}>
                        24/7 Emergency
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <MapPin className="w-4 h-4" />
                    <span>{clinic.address}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      <Navigation className="w-4 h-4" />
                      <span>{clinic.distance} km away</span>
                    </div>
                    <div className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      <Phone className="w-4 h-4" />
                      <span>{clinic.phone}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5" style={{ color: 'var(--accent-warm)' }} />
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {clinic.rating}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" style={{ color: clinic.isOpen ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                <span className={`text-sm ${clinic.isOpen ? '' : 'text-gray-500'}`} style={{ color: clinic.isOpen ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {clinic.isOpen ? 'Open' : 'Closed'} • {clinic.hours}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {clinic.services.map((service) => (
                  <span
                    key={service}
                    className="px-2 py-1 rounded-full text-xs font-medium"
                    style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                  >
                    {service}
                  </span>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="primary" size="md" className="flex-1">
                  Book Appointment
                </Button>
                <Button variant="secondary" size="md">
                  Get Directions
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredClinics.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <p className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
            No clinics found matching your search
          </p>
        </div>
      )}
    </div>
  );
};
