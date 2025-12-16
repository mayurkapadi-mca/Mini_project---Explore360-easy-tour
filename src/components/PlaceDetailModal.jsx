import { X, MapPin, Tag, Lock, Eye } from 'lucide-react';

const PlaceDetailModal = ({ place, isOpen, onClose }) => {
  if (!isOpen || !place) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-pink-500 text-white p-6 flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-bold">{place.name}</h2>
            <p className="text-indigo-100 mt-1">{place.category}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
            <p className="text-gray-700 leading-relaxed">{place.description}</p>
          </div>

          {/* Location */}
          {place.geo?.coordinates && (
            <div className="flex items-start gap-3">
              <MapPin className="text-red-500 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Location</h3>
                <p className="text-gray-600">
                  Lat: {place.geo.coordinates[1].toFixed(4)}, Lng: {place.geo.coordinates[0].toFixed(4)}
                </p>
                {place.address && <p className="text-gray-600">{place.address}</p>}
                {place.city && <p className="text-gray-600">{place.city}, {place.state}</p>}
              </div>
            </div>
          )}

          {/* Tags */}
          {place.tags && place.tags.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Tag size={20} /> Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {place.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Hidden Status */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            {place.isHidden ? (
              <>
                <Lock className="text-red-500" size={20} />
                <span className="font-semibold text-red-600">Hidden Place - Secret Gem!</span>
              </>
            ) : (
              <>
                <Eye className="text-green-500" size={20} />
                <span className="font-semibold text-green-600">Popular Attraction</span>
              </>
            )}
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            {place.ratingAvg !== undefined && (
              <div>
                <h4 className="text-sm font-semibold text-gray-600">Rating</h4>
                <p className="text-2xl font-bold text-yellow-500">
                  {place.ratingAvg.toFixed(1)} ⭐
                </p>
                <p className="text-xs text-gray-500">{place.ratingCount} reviews</p>
              </div>
            )}
            {place.category && (
              <div>
                <h4 className="text-sm font-semibold text-gray-600">Category</h4>
                <p className="text-lg font-semibold text-indigo-600 capitalize">{place.category}</p>
              </div>
            )}
          </div>

          {/* Opening Hours */}
          {place.openHours && Object.keys(place.openHours).length > 0 && (
            <div className="pt-4 border-t">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Opening Hours</h4>
              <div className="space-y-1 text-sm text-gray-600">
                {Object.entries(place.openHours).map(([day, hours]) => (
                  <div key={day} className="flex justify-between">
                    <span className="font-medium">{day}:</span>
                    <span>{hours}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full mt-6 py-3 bg-gradient-to-r from-indigo-600 to-pink-500 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-pink-600 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceDetailModal;
