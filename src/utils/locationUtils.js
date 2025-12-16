// OpenTripMap API documentation: https://opentripmap.io/
// Read API keys from Vite environment variables. Create `.env` with VITE_OPENTRIPMAP_KEY and VITE_UNSPLASH_KEY
const OPENTRIPMAP_API_KEY = import.meta.env.VITE_OPENTRIPMAP_KEY || '';
const UNSPLASH_API_KEY = import.meta.env.VITE_UNSPLASH_KEY || '';

// Helper: fetch with retries & exponential backoff for rate limiting (HTTP 429)
const fetchWithRetry = async (url, opts = {}, attempts = 3, backoff = 500) => {
  try {
    const res = await fetch(url, opts);
    if (res.status === 429 && attempts > 0) {
      // wait and retry
      await new Promise((r) => setTimeout(r, backoff));
      return fetchWithRetry(url, opts, attempts - 1, backoff * 2);
    }
    return res;
  } catch (err) {
    if (attempts > 0) {
      await new Promise((r) => setTimeout(r, backoff));
      return fetchWithRetry(url, opts, attempts - 1, backoff * 2);
    }
    throw err;
  }
};

// Get tourist attractions from OpenTripMap
export const getTouristAttractions = async (lat, lon) => {
  try {
    // Get places within 5000 meters radius
    const radius = 5000;
    if (!OPENTRIPMAP_API_KEY) {
      console.warn('OpenTripMap API key not set. Set VITE_OPENTRIPMAP_KEY in .env for better results.');
    }
    const response = await fetchWithRetry(
      `https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lon}&lat=${lat}&kinds=cultural,historical_places,museums,architecture,religion,tourist_facilities&format=json&apikey=${OPENTRIPMAP_API_KEY}`
    );
    const places = await response.json();

    // Get detailed information for each place (limited to top 10)
    const detailedPlaces = await Promise.all(
      places.slice(0, 10).map(async (place) => {
        const detailResponse = await fetchWithRetry(
          `https://api.opentripmap.com/0.1/en/places/xid/${place.xid}?apikey=${OPENTRIPMAP_API_KEY}`
        );
        const details = await detailResponse.json();
        
        // Use the preview image from OpenTripMap or a default image
        const imageUrl = details.preview?.source || 
                        `https://source.unsplash.com/800x600/?${encodeURIComponent(details.kinds || 'tourist attraction')}`;

        return {
          id: place.xid,
          name: details.name || 'Tourist Attraction',
          description: details.wikipedia_extracts?.text || details.info?.descr || 'A beautiful tourist destination.',
          image: imageUrl,
          rating: (place.rate || 3) + 2, // Convert to 5-star scale
          distance: `${(place.dist / 1000).toFixed(1)} km`,
          location: {
            lat: place.point.lat,
            lng: place.point.lon
          },
          type: details.kinds?.split(',')[0] || 'tourist_attraction',
          address: details.address?.road 
            ? `${details.address.road}${details.address.house_number ? `, ${details.address.house_number}` : ''}`
            : undefined
        };
      })
    );

    return detailedPlaces.filter(place => place.name !== 'Tourist Attraction');
  } catch (error) {
    console.error('Error fetching tourist attractions:', error);
    throw new Error('Failed to fetch tourist attractions');
  }
};

// Search locations using Nominatim
export const searchLocation = async (query) => {
  try {
    const response = await fetchWithRetry(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&limit=5`,
      { headers: { 'User-Agent': 'Explore360/1.0 (contact@example.com)' } }
    );

    if (!response.ok) {
      // return empty for non-200 to let caller handle
      console.warn('Nominatim returned non-OK status', response.status);
      return [];
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error in searchLocation:', error);
    return [];
  }
};

// Get coordinates from location name using Nominatim
export const getCoordinates = async (locationName) => {
  try {
    const response = await fetchWithRetry(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        locationName
      )}&format=json&limit=1`,
      { headers: { 'User-Agent': 'Explore360/1.0 (contact@example.com)' } }
    );
    const data = await response.json();

    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        displayName: data[0].display_name,
      };
    }
    throw new Error('Location not found');
  } catch (error) {
    throw new Error('Failed to get coordinates');
  }
};