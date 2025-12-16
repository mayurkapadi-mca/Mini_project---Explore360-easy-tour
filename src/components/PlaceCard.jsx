import { motion } from 'framer-motion';
import { Star, MapPin, Tag, Share2, MessageCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import FeedbackList from './FeedbackList';
import PlaceDetailModal from './PlaceDetailModal';
import MapComponent from './MapComponent';

const PlaceCard = ({ place, isSelected, onSelectChange })=> {
  const [showDetail, setShowDetail] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  
  const { name, description, category, tags, isHidden, geo } = place;

  // Truncate description to 120 characters
  const truncatedDescription = description?.length > 120 
    ? `${description.substring(0, 120)}...` 
    : description;

  const ratingDisplay = place.ratingAvg || 4.5;

  // Extract lat/lng from geo.coordinates [lng, lat]
  const placeLocation = geo?.coordinates ? {
    lat: geo.coordinates[1],
    lng: geo.coordinates[0],
    name: name
  } : null;

  // Auto-fetch feedback count on mount
  useEffect(() => {
    const fetchFeedbackCount = async () => {
      try {
        setFeedbackLoading(true);
        const response = await axios.get('http://localhost:5051/api/feedback', {
          params: { placeId: place._id }
        });
        setFeedbackCount(response.data ? response.data.length : 0);
      } catch (err) {
        console.error('Error fetching feedback count:', err);
        setFeedbackCount(0);
      } finally {
        setFeedbackLoading(false);
      }
    };

    if (place._id) {
      fetchFeedbackCount();
    }
  }, [place._id]);

  const handleShare = (platform) => {
    const shareText = `Check out ${name}! ${description?.substring(0, 100)}... 📍 ${place.distanceFromUser?.toFixed(1) || '?'} km away`;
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
      setShareMessage('📋 Link copied to clipboard!');
      setTimeout(() => setShareMessage(''), 2000);
      return;
    }
    
    if (url) {
      window.open(url, '_blank');
      setShowShareMenu(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ scale: 1.02 }}
        className={`relative bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition border-2 ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-transparent'}`}
      >
        {/* Selection Checkbox */}
        <div className="absolute top-2 left-2 z-10">
          <input
            type="checkbox"
            checked={isSelected || false}
            onChange={(e) => onSelectChange && onSelectChange(place._id, e.target.checked)}
            className="w-5 h-5 cursor-pointer accent-blue-600"
          />
        </div>

        <div className="relative h-48 bg-gradient-to-br from-indigo-400 to-pink-400 flex items-center justify-center">
          <div className="text-center text-white">
            <p className="text-4xl mb-2">
              {category === 'temple' && '🏛️'}
              {category === 'garden' && '🌳'}
              {category === 'nature' && '🌲'}
              {category === 'beach' && '🏖️'}
              {category === 'historical' && '📜'}
              {category === 'winery' && '🍷'}
              {!['temple', 'garden', 'nature', 'beach', 'historical', 'winery'].includes(category) && '📍'}
            </p>
            <p className="text-sm font-semibold capitalize">{category}</p>
          </div>
          <div className="absolute top-2 right-2 bg-white px-3 py-1 rounded-full shadow flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium">{ratingDisplay.toFixed(1)}</span>
          </div>
          {isHidden && (
            <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
              🔒 Hidden
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2 text-gray-900">{name}</h3>
          <p className="text-gray-600 text-sm mb-3">{truncatedDescription}</p>
          
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                  +{tags.length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Distance from user */}
          {place.distanceFromUser !== undefined && (
            <div className="mb-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-semibold text-blue-700">
                📍 {place.distanceFromUser.toFixed(1)} km away
              </p>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex gap-2">
              <button
                onClick={() => setShowDetail(true)}
                className="flex-1 py-2 bg-gradient-to-r from-indigo-600 to-pink-500 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-pink-600 transition"
              >
                View Details
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  className="py-2 px-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition flex items-center gap-1"
                  title="Share this place"
                >
                  <Share2 size={18} />
                </button>
                
                {/* Share Menu */}
                {showShareMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="absolute top-12 right-0 bg-white rounded-lg shadow-xl z-50 overflow-hidden w-48 border border-gray-200"
                  >
                    <button
                      onClick={() => handleShare('whatsapp')}
                      className="w-full px-4 py-2 text-left hover:bg-green-50 transition flex items-center gap-2 text-green-600 font-medium"
                    >
                      <span>💬</span> Share on WhatsApp
                    </button>
                    <button
                      onClick={() => handleShare('facebook')}
                      className="w-full px-4 py-2 text-left hover:bg-blue-50 transition flex items-center gap-2 text-blue-600 font-medium"
                    >
                      <span>f</span> Share on Facebook
                    </button>
                    <button
                      onClick={() => handleShare('twitter')}
                      className="w-full px-4 py-2 text-left hover:bg-sky-50 transition flex items-center gap-2 text-sky-500 font-medium"
                    >
                      <span>𝕏</span> Share on Twitter
                    </button>
                    <button
                      onClick={() => handleShare('copy')}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 transition flex items-center gap-2 text-gray-700 font-medium border-t"
                    >
                      <span>📋</span> Copy Link
                    </button>
                  </motion.div>
                )}
              </div>
            </div>

            {shareMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium"
              >
                {shareMessage}
              </motion.div>
            )}

            {placeLocation && (
              <button
                onClick={() => setShowMap(true)}
                className="w-full py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                <MapPin size={18} /> View on Map
              </button>
            )}

            <button
              onClick={() => setShowFeedback(true)}
              className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium flex items-center justify-center gap-2"
            >
              <MessageCircle size={16} />
              Feedback {feedbackCount > 0 ? `(${feedbackCount})` : '(0)'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Detail Modal */}
      <PlaceDetailModal place={place} isOpen={showDetail} onClose={() => setShowDetail(false)} />

      {/* Map Modal */}
      {showMap && placeLocation && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl rounded-lg overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-600 to-blue-600 text-white">
              <h3 className="text-xl font-semibold">{name}</h3>
              <button 
                onClick={() => setShowMap(false)} 
                className="text-2xl hover:bg-white hover:bg-opacity-20 p-1 rounded transition"
              >
                ×
              </button>
            </div>
            <div style={{ height: '500px' }}>
              <MapComponent
                center={placeLocation}
                places={[place]}
                defaultCenter={placeLocation}
                height="500px"
              />
            </div>
            <div className="p-4 bg-gray-50 border-t">
              <button
                onClick={() => setShowMap(false)}
                className="w-full py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
              >
                Close Map
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedback && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-2xl max-h-[80vh] overflow-auto rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Feedback for {name}</h3>
              <button 
                onClick={() => setShowFeedback(false)} 
                className="text-gray-600 hover:text-gray-900 text-2xl"
              >
                ×
              </button>
            </div>
            <FeedbackList placeId={place._id} placeName={name} />
          </div>
        </div>
      )}
    </>
  );
};

export default PlaceCard;