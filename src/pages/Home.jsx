import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Locate, Navigation, Share2 } from 'lucide-react';
import PlaceCard from '../components/PlaceCard';
import MapComponent from '../components/MapComponent';
import axios from 'axios';
import { getUserLocation, calculateDistance } from '../utils/geolocationUtils';
import { calculateOptimalRoute } from '../utils/routeUtils';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [radius, setRadius] = useState(5000); // Default 5km in meters
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [center, setCenter] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [userLocationError, setUserLocationError] = useState('');
  const [selectedPlaces, setSelectedPlaces] = useState([]);
  const [showRoute, setShowRoute] = useState(false);
  const [routeData, setRouteData] = useState(null);
  const [showRouteShareMenu, setShowRouteShareMenu] = useState(false);
  const [routeShareMessage, setRouteShareMessage] = useState('');

  // Get user's current location
  const handleGetUserLocation = async () => {
    setLocatingUser(true);
    setUserLocationError('');
    try {
      const loc = await getUserLocation();
      setUserLocation(loc);
      console.log('User location:', loc);
      // Set map center to user location and fetch nearby places from backend
      setCenter({ lat: loc.lat, lng: loc.lng, display_name: 'Your Location' });
      setLocationName('Your Location');
      try {
        const resp = await axios.get('http://localhost:5051/api/places/nearby', {
          params: { lat: loc.lat, lng: loc.lng, radius: Number(radius) }
        });
        if (Array.isArray(resp.data)) {
          setPlaces(resp.data);
        }
      } catch (nearErr) {
        console.error('Nearby search error:', nearErr);
      }
    } catch (err) {
      setUserLocationError('Unable to access your location. Please enable location access in browser settings.');
      console.error('Geolocation error:', err);
    } finally {
      setLocatingUser(false);
    }
  };

  // Calculate distances from user to places
  const placesWithDistance = places.map(place => {
    if (userLocation && place.geo?.coordinates) {
      const [lng, lat] = place.geo.coordinates;
      const distance = calculateDistance(userLocation.lat, userLocation.lng, lat, lng);
      return { ...place, distanceFromUser: distance };
    }
    return place;
  });

  // Search for hidden places near the entered location
  const searchPlaces = async (query) => {
    setLoading(true);
    setError('');
    try {
      // Call backend /api/places/search endpoint which geocodes and returns nearby places (all types)
      const resp = await axios.get('http://localhost:5051/api/places/search', {
        params: { place: query, radius: Number(radius), onlyHidden: false, limit: 50 }
      });

      const { center: c, places: attractions, count } = resp.data;
      if (!c || !attractions) throw new Error('No results returned from backend');

      setCenter({ lat: c.lat, lng: c.lng, display_name: query });
      setLocationName(query);
      if (attractions.length === 0) {
        setError(`No places found near "${query}" within ${(radius / 1000).toFixed(1)}km radius.`);
        setPlaces([]);
        return;
      }
      setPlaces(attractions);
    } catch (err) {
      console.error('Search error:', err);
      setError(err.response?.data?.error || err.message || 'Could not find the specified location. Please try again.');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchPlaces(searchQuery);
      // Scroll to results section after a short delay
      setTimeout(() => {
        const resultsSection = document.getElementById('results-section');
        if (resultsSection) {
          resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 500);
    }
  };

  // Toggle place selection for route planning
  const togglePlaceSelection = (placeId) => {
    setSelectedPlaces(prev => 
      prev.includes(placeId) 
        ? prev.filter(id => id !== placeId)
        : [...prev, placeId]
    );
  };

  const selectAll = () => {
    const ids = places.map(p => p._id);
    setSelectedPlaces(ids);
  };

  const clearSelection = () => {
    setSelectedPlaces([]);
  };

  // Create optimal route from selected places
  const handleCreateRoute = () => {
    if (!userLocation) {
      alert('Please enable location access first by clicking "Use My Location"');
      return;
    }
    if (selectedPlaces.length === 0) {
      alert('Please select at least one place to create a route');
      return;
    }

    // Get selected places data with all details
    const selectedPlacesData = placesWithDistance.filter(p => selectedPlaces.includes(p._id));
    
    // Calculate optimal route using nearest neighbor algorithm
    const route = calculateOptimalRoute([userLocation.lat, userLocation.lng], selectedPlacesData);
    
    // Calculate distances between each waypoint for detailed information
    const waypointDistances = [];
    if (route.route && route.route.length > 1) {
      for (let i = 0; i < route.route.length - 1; i++) {
        const [lat1, lng1] = route.route[i];
        const [lat2, lng2] = route.route[i + 1];
        const dist = calculateDistance(lat1, lng1, lat2, lng2);
        waypointDistances.push(dist);
      }
    }
    
    // Store comprehensive route data
    setRouteData({
      ...route,
      startPoint: userLocation,
      selectedPlaces: selectedPlacesData,
      waypointDistances: waypointDistances,
      createdAt: new Date().toLocaleString()
    });
    setShowRoute(true);

    // Scroll to results with smooth animation
    setTimeout(() => {
      const routeSection = document.getElementById('route-section');
      if (routeSection) {
        routeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  };

  const [showGoogleMapsMenu, setShowGoogleMapsMenu] = useState(false);

  // Open route in Google Maps with different options
  const handleOpenInGoogleMaps = (mode = 'directions') => {
    if (!routeData || !routeData.places || routeData.places.length === 0) {
      alert('No route data available');
      return;
    }

    let mapsUrl = '';
    
    if (mode === 'directions') {
      // Build directions URL with waypoints
      const origin = `${userLocation.lat},${userLocation.lng}`;
      const waypoints = routeData.places
        .slice(0, -1) // All places except the last one become waypoints
        .map(place => {
          if (place.geo?.coordinates) {
            const [lng, lat] = place.geo.coordinates;
            // Include place name in waypoint for better readability
            return `${lat},${lng}(${encodeURIComponent(place.name)})`;
          }
          return null;
        })
        .filter(Boolean)
        .join('|');
      
      const destination = routeData.places[routeData.places.length - 1];
      let destCoords = null;
      if (destination.geo?.coordinates) {
        const [lng, lat] = destination.geo.coordinates;
        destCoords = `${lat},${lng}`;
      }

      if (!destCoords) {
        alert('Could not generate Google Maps route - missing destination coordinates');
        return;
      }

      // Build directions URL
      mapsUrl = waypoints 
        ? `https://www.google.com/maps/dir/${origin}/${waypoints}/${destCoords}?travelmode=driving`
        : `https://www.google.com/maps/dir/${origin}/${destCoords}?travelmode=driving`;
    } 
    else if (mode === 'explore') {
      // Open in explore/map view showing all places
      if (routeData.places.length === 0) return;
      
      // Center map on first place
      const firstPlace = routeData.places[0];
      if (firstPlace.geo?.coordinates) {
        const [lng, lat] = firstPlace.geo.coordinates;
        mapsUrl = `https://www.google.com/maps?q=${lat},${lng}&z=12&t=m`;
      }
    }
    else if (mode === 'transit') {
      // Public transit directions
      const origin = `${userLocation.lat},${userLocation.lng}`;
      const destination = routeData.places[routeData.places.length - 1];
      if (destination.geo?.coordinates) {
        const [lng, lat] = destination.geo.coordinates;
        mapsUrl = `https://www.google.com/maps/dir/${origin}/${lat},${lng}?travelmode=transit`;
      }
    }
    else if (mode === 'walking') {
      // Walking directions
      const origin = `${userLocation.lat},${userLocation.lng}`;
      const waypoints = routeData.places
        .slice(0, -1)
        .map(place => {
          if (place.geo?.coordinates) {
            const [lng, lat] = place.geo.coordinates;
            return `${lat},${lng}`;
          }
          return null;
        })
        .filter(Boolean)
        .join('|');
      
      const destination = routeData.places[routeData.places.length - 1];
      if (destination.geo?.coordinates) {
        const [lng, lat] = destination.geo.coordinates;
        mapsUrl = waypoints 
          ? `https://www.google.com/maps/dir/${origin}/${waypoints}/${lat},${lng}?travelmode=walking`
          : `https://www.google.com/maps/dir/${origin}/${lat},${lng}?travelmode=walking`;
      }
    }

    if (mapsUrl) {
      window.open(mapsUrl, '_blank');
      setShowGoogleMapsMenu(false);
    } else {
      alert('Could not generate Google Maps URL. Please ensure all route waypoints have coordinates.');
    }
  };

  // Share route on social media
  const handleShareRoute = (platform) => {
    if (!routeData || !routeData.places) {
      alert('No route to share');
      return;
    }

    const placeNames = routeData.places.map(p => p.name).join(' → ');
    const shareText = `Check out my travel route! 🗺️\n${placeNames}\n⏱️ Distance: ${routeData.totalDistance.toFixed(1)} km\n📍 Stops: ${routeData.places.length} places\n\nExplore360 - Discover Hidden Gems!`;
    const shareUrl = `${window.location.origin}`;
    
    let url = '';
    if (platform === 'whatsapp') {
      url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    } else if (platform === 'facebook') {
      url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    } else if (platform === 'twitter') {
      url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(shareText);
      setRouteShareMessage('📋 Route details copied to clipboard!');
      setTimeout(() => setRouteShareMessage(''), 2000);
      return;
    }
    
    if (url) {
      window.open(url, '_blank');
      setShowRouteShareMenu(false);
    }
  };
  useEffect(() => {
    const handleScroll = () => {
      const el = window.__explore360HeroRef;
      if (!el) return;
      const sc = window.scrollY || window.pageYOffset || 0;
      // convert to a small percent offset (max ~8%) for subtle parallax
      const offset = Math.min(sc / 20, 8);
      el.style.backgroundPosition = `center ${50 + offset}%`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="pt-20 min-h-screen bg-gradient-to-b from-white via-indigo-50 to-white">
      {/* Hero Section with tourism background */}
      <div className="relative">
        <div className="h-[480px] hero-zoom__container">
          <div
            ref={slidesRef => {
              if (slidesRef) slidesRef.style.backgroundPosition = 'center 50%';
              if (slidesRef) (window.__explore360HeroRef = slidesRef);
            }}
            className="hero-slides relative w-full h-full z-0"
          >
            {[
              'https://images.unsplash.com/photo-1505765051584-8c7f1f3b2d1a?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1526481280698-8a44e6f7f1a2?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?auto=format&fit=crop&w=1600&q=80',
              'https://images.unsplash.com/photo-1526779259212-8d758b61b0c8?auto=format&fit=crop&w=1600&q=80'
            ].map((src, i) => (
              <div
                key={`hero-${i}`}
                className="hero-slide absolute inset-0"
                style={{ backgroundImage: `url(${src})`, animationDelay: `${i * 4}s` }}
              />
            ))}
            <div className="absolute inset-0 bg-black/45 pointer-events-none z-10" />
          </div>
        </div>

          <div className="absolute left-0 right-0 top-[28%] transform -translate-y-1/2 flex items-center z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              {/* Responsive stacked search bar: stacks vertically on small screens */}
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mx-auto w-full max-w-3xl text-left bg-white/90 backdrop-blur-sm rounded-xl px-4 mt-1 shadow-2xl border border-gray-100"
              >
                <form onSubmit={handleSearch} className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-3 py-3">
                  <div className="relative flex-1 w-full">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">Search</span>
                    <input
                      type="text"
                      placeholder="Search location (e.g., Pune)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-12 pl-16 pr-3 text-sm rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white border border-gray-200"
                      aria-label="Search location"
                    />
                  </div>

                  <div className="flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      type="number"
                      min="0.5"
                      max="50"
                      step="0.5"
                      value={(radius / 1000).toFixed(1)}
                      onChange={(e) => setRadius(parseFloat(e.target.value) * 1000)}
                      className="w-full sm:w-20 h-10 px-2 text-sm rounded-md text-gray-700 focus:outline-none bg-white border border-gray-200"
                      title="Radius (km)"
                    />

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:w-auto h-10 px-4 bg-gradient-to-r from-indigo-600 to-pink-500 text-white rounded-lg hover:from-indigo-700 hover:to-pink-600 disabled:opacity-60 shadow-md flex items-center justify-center gap-2 text-sm"
                    >
                      Search
                    </button>

                    <button
                      type="button"
                      onClick={handleGetUserLocation}
                      disabled={locatingUser}
                      className="w-full sm:w-auto h-10 px-3 bg-white text-indigo-700 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-60 flex items-center justify-center text-sm font-medium"
                      title="Use my location"
                    >
                      Use my location
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>

      {/* Full map below hero — centered and using 70% of viewport width */}
      <div className="flex justify-center mt-8">
        <div style={{ width: '70vw', maxWidth: '1200px' }} className="rounded-xl overflow-hidden shadow-2xl ring-1 ring-indigo-100 border border-gray-100">
          <MapComponent
            defaultCenter={{ lat: 22.9734, lng: 78.6569 }}
            center={center}
            places={places}
            userLocation={userLocation}
            routeData={routeData}
            height={460}
          />
        </div>
      </div>
      </div>

      {/* Route Information Section */}
      {showRoute && routeData && (
        <div id="route-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg my-8">
          <h2 className="text-3xl font-bold mb-6 text-gray-900 flex items-center gap-2">
            <Navigation className="w-8 h-8 text-blue-600" />
            Optimized Route Plan
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Route Stats */}
            <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-blue-600">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">📍 Total Distance</h3>
              <p className="text-4xl font-bold text-blue-600">{routeData.totalDistance.toFixed(1)} km</p>
              <p className="text-sm text-gray-500 mt-2">One-way distance</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-green-600">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">🎯 Places Selected</h3>
              <p className="text-4xl font-bold text-green-600">{routeData.places.length}</p>
              <p className="text-sm text-gray-500 mt-2">Stops on your route</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-purple-600">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">⏱️ Estimated Time</h3>
              <p className="text-4xl font-bold text-purple-600">{(routeData.totalDistance / 50 * 60).toFixed(0)} min</p>
              <p className="text-sm text-gray-500 mt-2">At 50 km/h avg speed</p>
            </div>
          </div>

          {/* Route Steps */}
          <div className="bg-white rounded-lg p-6 shadow-md">
            <h3 className="text-xl font-bold mb-2 text-gray-900">Your Route (In Order)</h3>
            <p className="text-sm text-gray-600 mb-4">Route created: {routeData.createdAt}</p>
            <div className="space-y-3">
              {/* Start point */}
              <div className="flex gap-4 items-start pb-3 border-b-2 border-blue-300">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold text-sm">
                    START
                  </div>
                </div>
                <div className="flex-grow">
                  <p className="font-semibold text-gray-900">📍 Your Current Location</p>
                  <p className="text-sm text-gray-600">
                    Latitude: {userLocation.lat.toFixed(4)}, Longitude: {userLocation.lng.toFixed(4)}
                  </p>
                  <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                    <p className="text-xs text-blue-700 font-semibold">Starting point for your optimized route</p>
                  </div>
                </div>
              </div>

              {/* Route waypoints with segment distances */}
              {routeData.places.map((place, index) => (
                <div key={place._id}>
                  {/* Connecting line with distance */}
                  {routeData.waypointDistances && routeData.waypointDistances[index] !== undefined && (
                    <div className="flex gap-4 items-center py-2">
                      <div className="w-10 flex justify-center">
                        <div className="w-1 h-12 bg-gradient-to-b from-blue-400 to-green-400"></div>
                      </div>
                      <div className="bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                        <span className="text-xs font-semibold text-amber-700">
                          ➜ {routeData.waypointDistances[index].toFixed(1)} km
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {/* Waypoint */}
                  <div className="flex gap-4 items-start pb-3 border-b border-gray-200 last:border-b-0">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-green-600 text-white font-bold text-sm">
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-grow">
                      <p className="font-semibold text-gray-900">{place.name}</p>
                      <p className="text-sm text-gray-600">{place.description}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {place.distanceFromUser && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                            📍 {place.distanceFromUser.toFixed(1)} km from start
                          </span>
                        )}
                        {place.category && (
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-semibold capitalize">
                            {place.category}
                          </span>
                        )}
                        {place.ratingAvg && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-semibold">
                            ⭐ {place.ratingAvg.toFixed(1)}/5
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <div className="relative flex-1">
              <button
                onClick={() => setShowGoogleMapsMenu(!showGoogleMapsMenu)}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition font-semibold flex items-center justify-center gap-2"
                title="Open route in Google Maps with multiple options"
              >
                🗺️ Open in Google Maps
              </button>
              
              {/* Google Maps Options Menu */}
              {showGoogleMapsMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute top-14 left-0 bg-white rounded-lg shadow-xl z-50 overflow-hidden w-56 border border-gray-200"
                >
                  <button
                    onClick={() => handleOpenInGoogleMaps('directions')}
                    className="w-full px-4 py-3 text-left hover:bg-blue-50 transition flex items-center gap-3 text-blue-700 font-medium border-b border-gray-100"
                  >
                    <span className="text-lg">🚗</span>
                    <div>
                      <div className="font-semibold">Driving Directions</div>
                      <div className="text-xs text-gray-500">Turn-by-turn navigation</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleOpenInGoogleMaps('walking')}
                    className="w-full px-4 py-3 text-left hover:bg-green-50 transition flex items-center gap-3 text-green-700 font-medium border-b border-gray-100"
                  >
                    <span className="text-lg">🚶</span>
                    <div>
                      <div className="font-semibold">Walking Route</div>
                      <div className="text-xs text-gray-500">Pedestrian-friendly path</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleOpenInGoogleMaps('transit')}
                    className="w-full px-4 py-3 text-left hover:bg-purple-50 transition flex items-center gap-3 text-purple-700 font-medium border-b border-gray-100"
                  >
                    <span className="text-lg">🚌</span>
                    <div>
                      <div className="font-semibold">Public Transit</div>
                      <div className="text-xs text-gray-500">Bus, train, metro routes</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleOpenInGoogleMaps('explore')}
                    className="w-full px-4 py-3 text-left hover:bg-orange-50 transition flex items-center gap-3 text-orange-700 font-medium"
                  >
                    <span className="text-lg">🔍</span>
                    <div>
                      <div className="font-semibold">Explore Map</div>
                      <div className="text-xs text-gray-500">Browse locations</div>
                    </div>
                  </button>
                </motion.div>
              )}
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowRouteShareMenu(!showRouteShareMenu)}
                className="py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold flex items-center gap-2"
                title="Share this route"
              >
                <Share2 size={18} />
                Share
              </button>
              
              {/* Route Share Menu */}
              {showRouteShareMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute top-12 right-0 bg-white rounded-lg shadow-xl z-50 overflow-hidden w-48 border border-gray-200"
                >
                  <button
                    onClick={() => handleShareRoute('whatsapp')}
                    className="w-full px-4 py-2 text-left hover:bg-green-50 transition flex items-center gap-2 text-green-600 font-medium"
                  >
                    <span>💬</span> Share on WhatsApp
                  </button>
                  <button
                    onClick={() => handleShareRoute('facebook')}
                    className="w-full px-4 py-2 text-left hover:bg-blue-50 transition flex items-center gap-2 text-blue-600 font-medium"
                  >
                    <span>f</span> Share on Facebook
                  </button>
                  <button
                    onClick={() => handleShareRoute('twitter')}
                    className="w-full px-4 py-2 text-left hover:bg-sky-50 transition flex items-center gap-2 text-sky-500 font-medium"
                  >
                    <span>𝕏</span> Share on Twitter
                  </button>
                  <button
                    onClick={() => handleShareRoute('copy')}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 transition flex items-center gap-2 text-gray-700 font-medium border-t"
                  >
                    <span>📋</span> Copy Route
                  </button>
                </motion.div>
              )}
            </div>

            {routeShareMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-20 right-4 py-2 px-4 bg-green-100 text-green-700 rounded-lg text-sm font-medium shadow-lg"
              >
                {routeShareMessage}
              </motion.div>
            )}
            
            <button
              onClick={() => setShowRoute(false)}
              className="flex-1 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold"
            >
              Close Route
            </button>
            <button
              onClick={() => {
                setSelectedPlaces([]);
                setShowRoute(false);
                setRouteData(null);
              }}
              className="flex-1 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Results Section */}
      <div id="results-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Searching for places...</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-600 bg-red-50 p-4 rounded-lg">
            {error}
          </div>
        ) : places.length > 0 && center ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-semibold">Tourist Places near {locationName.split(',')[0]}</h2>
                <p className="text-sm text-gray-500 mt-1">Select places to build an optimized route — choose multiple cards using the checkboxes.</p>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={selectAll} className="px-3 py-2 bg-gray-100 rounded-md text-sm hover:bg-gray-200">Select all</button>
                <button onClick={clearSelection} className="px-3 py-2 bg-gray-100 rounded-md text-sm hover:bg-gray-200">Clear</button>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2 bg-blue-100 text-blue-800 rounded-full font-semibold">{selectedPlaces.length} selected</span>
                  <button
                    onClick={handleCreateRoute}
                    disabled={selectedPlaces.length === 0}
                    className={`px-4 py-2 rounded-md font-semibold transition flex items-center gap-2 text-sm ${
                      selectedPlaces.length === 0
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg transform hover:scale-105'
                    }`}
                    title={selectedPlaces.length === 0 ? 'Select at least one place to create a route' : 'Create an optimized route from your location through selected places'}
                  >
                    <Navigation size={16} />
                    Create Route {selectedPlaces.length > 0 && `(${selectedPlaces.length})`}
                  </button>
                </div>
              </div>
            </div>

            {/* Map is now displayed below the hero and updates from the hero search — removed duplicate map here */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {placesWithDistance.map((place) => (
                <PlaceCard 
                  key={place._id || place.id} 
                  place={place}
                  isSelected={selectedPlaces.includes(place._id)}
                  onSelectChange={togglePlaceSelection}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default Home;