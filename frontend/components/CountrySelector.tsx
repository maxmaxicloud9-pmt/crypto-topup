'use client';

import { useState } from 'react';
import { Search, Globe } from 'lucide-react';

interface CountrySelectorProps {
  onSelect: (countryCode: string) => void;
}

// Sample countries for demo
const COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
];

export default function CountrySelector({ onSelect }: CountrySelectorProps) {
  const [search, setSearch] = useState('');

  const filteredCountries = COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(search.toLowerCase()) ||
    country.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Search countries..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-900 rounded-lg border border-gray-700 focus:border-bitcoin focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
        {filteredCountries.map((country) => (
          <button
            key={country.code}
            onClick={() => onSelect(country.code)}
            className="p-4 bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors text-left group"
          >
            <div className="flex items-center space-x-3">
              <div className="text-2xl">{country.flag}</div>
              <div>
                <h3 className="font-semibold group-hover:text-bitcoin transition-colors">
                  {country.name}
                </h3>
                <p className="text-sm text-gray-400">{country.code}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {filteredCountries.length === 0 && (
        <div className="text-center py-8">
          <Globe className="h-12 w-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No countries found</p>
        </div>
      )}
    </div>
  );
}