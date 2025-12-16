import { useState, useRef, useEffect } from 'react';
import { searchLocation } from '../utils/locationUtils';

const SearchBox = ({ onLocationSelect }) => {
  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // debounce user typing to avoid spamming Nominatim (200-500ms)
  const debounceRef = useRef(null);
  const [rateLimited, setRateLimited] = useState(false);

  const doSearch = async (value) => {
    if (value.length <= 2) {
      setSuggestions([]);
      return;
    }
    setIsLoading(true);
    setRateLimited(false);
    try {
      const results = await searchLocation(value);
      setSuggestions(results);
    } catch (error) {
      console.error('Error searching location:', error);
      if (error && error.status === 429) {
        setRateLimited(true);
      }
    }
    setIsLoading(false);
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value), 300);
  };

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  const handleSelectLocation = (location) => {
    onLocationSelect({
      lat: parseFloat(location.lat),
      lng: parseFloat(location.lon),
      name: location.display_name
    });
    setSearchText(location.display_name);
    setSuggestions([]);
  };

  return (
    <div className="relative w-full max-w-md">
      <input
        type="text"
        value={searchText}
        onChange={handleSearch}
        placeholder="Search location..."
        className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      {isLoading && (
        <div className="absolute right-3 top-3">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
        </div>
      )}
      {rateLimited && (
        <div className="mt-2 text-xs text-yellow-600">Rate limit hit — slowing requests. Please try again shortly.</div>
      )}
      {suggestions.length > 0 && (
        <div className="absolute w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
          {suggestions.map((location) => (
            <div
              key={location.place_id}
              onClick={() => handleSelectLocation(location)}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
            >
              <p className="text-sm">{location.display_name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBox;