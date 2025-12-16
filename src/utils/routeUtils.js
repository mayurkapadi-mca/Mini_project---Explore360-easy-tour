// Calculate distance between two coordinates using Haversine formula
function getDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate total distance for a route (array of coordinates)
function calculateTotalDistance(route) {
  let total = 0;
  for (let i = 0; i < route.length - 1; i++) {
    const [lat1, lng1] = route[i];
    const [lat2, lng2] = route[i + 1];
    total += getDistance(lat1, lng1, lat2, lng2);
  }
  return total;
}

// Nearest neighbor heuristic for TSP - finds a reasonably optimal route
export function calculateOptimalRoute(startPoint, places) {
  if (!places || places.length === 0) return [];

  const [startLat, startLng] = startPoint;
  
  // Convert places to coordinate format [lat, lng]
  const unvisited = places.map(place => {
    const [lng, lat] = place.geo.coordinates;
    return {
      lat,
      lng,
      placeId: place._id,
      name: place.name
    };
  });

  let route = [[startLat, startLng]]; // Start with user location
  let visited = [];
  let current = { lat: startLat, lng: startLng };

  // Nearest neighbor algorithm
  while (unvisited.length > 0) {
    let nearest = null;
    let nearestIdx = -1;
    let minDist = Infinity;

    // Find nearest unvisited place
    for (let i = 0; i < unvisited.length; i++) {
      const place = unvisited[i];
      const dist = getDistance(current.lat, current.lng, place.lat, place.lng);
      if (dist < minDist) {
        minDist = dist;
        nearest = place;
        nearestIdx = i;
      }
    }

    if (nearest) {
      route.push([nearest.lat, nearest.lng]);
      visited.push(nearest);
      unvisited.splice(nearestIdx, 1);
      current = nearest;
    }
  }

  // Return to start point if you want a loop
  // route.push([startLat, startLng]);

  return {
    route, // Array of [lat, lng] coordinates in order
    places: visited, // Places in order of visit
    totalDistance: calculateTotalDistance(route)
  };
}

// Calculate distance between start and end point
export function getRoutDistance(startLat, startLng, endLat, endLng) {
  return getDistance(startLat, startLng, endLat, endLng);
}
