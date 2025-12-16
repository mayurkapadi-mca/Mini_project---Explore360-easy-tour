import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom user location icon (blue)
const userIcon = new L.Icon({
  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Custom route marker icon (green)
const routeIcon = new L.Icon({
  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const MapComponent = ({ places, center, onLocationChange, defaultCenter, height = 400, userLocation, routeData }) => {
  const [map, setMap] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(center || defaultCenter);

  const mapStyle = {
    width: '100%',
    height: typeof height === 'number' ? `${height}px` : height,
  };

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    if (onLocationChange) {
      onLocationChange(location);
    }
    if (map) {
      map.setView([location.lat, location.lng], 13);
    }
  };

  // Update map view when center changes
  useEffect(() => {
    const view = center || defaultCenter;
    if (map && view) {
      map.setView([view.lat, view.lng], 13);
    }
  }, [map, center, defaultCenter]);

  // Keep selectedLocation in sync with center/default
  useEffect(() => {
    const view = center || defaultCenter;
    if (view) setSelectedLocation(view);
  }, [center, defaultCenter]);

  // Auto-fit map bounds when route is displayed
  useEffect(() => {
    if (map && routeData && routeData.route && routeData.route.length > 0) {
      const bounds = L.latLngBounds(routeData.route);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, routeData]);

  const initial = center || defaultCenter;
  if (!initial) return null;

  return (
    <div className="w-full relative map-wrapper z-0">
      <MapContainer
        center={[initial.lat, initial.lng]}
        zoom={13}
        style={mapStyle}
        whenCreated={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/positron/{z}/{x}/{y}{r}.png"
        />

        {/* Route Polyline */}
        {routeData && routeData.route && routeData.route.length > 1 && (
          <Polyline
            positions={routeData.route}
            color="blue"
            weight={3}
            opacity={0.7}
            dashArray="5, 10"
          />
        )}

        {/* Route waypoint markers with numbers */}
        {routeData && routeData.places && routeData.places.map((place, index) => {
          // Extract coordinates with proper null checking
          let lat, lng;
          if (!place.geo?.coordinates && !place.location?.coordinates) {
            return null; // Skip if no coordinates
          }
          
          if (place.geo?.coordinates) {
            [lng, lat] = place.geo.coordinates;
          } else if (place.location?.coordinates) {
            [lng, lat] = place.location.coordinates;
          } else {
            return null;
          }
          
          return (
            <Marker 
              key={`route-${place._id}`} 
              position={[lat, lng]}
              icon={routeIcon}
            >
              <Popup>
                <div className="p-2">
                  <strong className="text-lg">#{index + 1} - {place.name}</strong>
                  <p className="text-xs text-gray-600 mt-1">{place.description}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* User Location Marker */}
        {userLocation && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
              <Popup>
                <div className="p-2">
                  <strong>📍 Your Location</strong>
                  <p className="text-xs text-gray-600">
                    Lat: {userLocation.lat.toFixed(4)}, Lng: {userLocation.lng.toFixed(4)}
                  </p>
                  {userLocation.accuracy && (
                    <p className="text-xs text-gray-500">Accuracy: ±{(userLocation.accuracy / 1000).toFixed(1)} km</p>
                  )}
                </div>
              </Popup>
            </Marker>
            {/* Accuracy circle around user location */}
            {userLocation.accuracy && (
              <Circle
                center={[userLocation.lat, userLocation.lng]}
                radius={userLocation.accuracy}
                pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }}
              />
            )}
          </>
        )}

        {/* Place Markers */}
        {places?.map((place) => {
          // Extract lat/lng from geo.coordinates (stored as [lng, lat]) or fallback to direct lat/lng
          let lat, lng;
          if (place.geo?.coordinates) {
            [lng, lat] = place.geo.coordinates;
          } else if (place.location?.coordinates) {
            [lng, lat] = place.location.coordinates;
          } else {
            lat = place.lat;
            lng = place.lng;
          }
          
          // Skip if no valid coordinates
          if (!lat || !lng) return null;
          
          return (
            <Marker key={place._id || place.id} position={[lat, lng]}>
              <Popup>
                <div className="p-2 max-w-xs">
                  <h3 className="font-semibold">{place.name}</h3>
                  {place.description && <p className="text-sm text-gray-600">{place.description}</p>}
                  {place.tags && place.tags.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">{place.tags.join(', ')}</p>
                  )}
                  {place.isHidden && <p className="text-xs text-red-600 font-semibold mt-1">🔒 Hidden Place</p>}
                  {place.distanceFromUser !== undefined && (
                    <p className="text-xs text-blue-600 font-semibold mt-1">📍 {place.distanceFromUser.toFixed(1)} km away</p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Marker for searched/center location */}
        {(center || defaultCenter) && (
          <Marker position={[ (center || defaultCenter).lat, (center || defaultCenter).lng ]}>
            <Popup>
              <div className="p-2">
                <strong>{(center && center.display_name) || (defaultCenter && defaultCenter.name) || 'Search location'}</strong>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;