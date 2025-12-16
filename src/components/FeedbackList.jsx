import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { RefreshCw } from 'lucide-react';
import Lightbox from './Lightbox';

const Stars = ({ value = 0 }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <svg key={i} className={`w-4 h-4 ${i <= value ? 'text-yellow-400' : 'text-gray-300'}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.97a1 1 0 00.95.69h4.174c.969 0 1.371 1.24.588 1.81l-3.376 2.455a1 1 0 00-.364 1.118l1.287 3.97c.3.921-.755 1.688-1.54 1.118l-3.376-2.455a1 1 0 00-1.176 0L5.13 17.06c-.784.57-1.838-.197-1.539-1.118l1.287-3.97a1 1 0 00-.364-1.118L.599 8.399c-.783-.57-.38-1.81.588-1.81h4.174a1 1 0 00.95-.69l1.286-3.97z" />
      </svg>
    );
  }
  return <div className="flex items-center gap-1">{stars}</div>;
};

const timeAgo = (iso) => {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
};

const FeedbackList = ({ placeId, placeName }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageSize] = useState(6);
  const [visible, setVisible] = useState(pageSize);
  const [showEmptyModal, setShowEmptyModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // lightbox state
  const [lbOpen, setLbOpen] = useState(false);
  const [lbItems, setLbItems] = useState([]);
  const [lbIndex, setLbIndex] = useState(0);

  const BACKEND_URL = 'http://localhost:5051';

  const fetchFeedback = async (isRefresh = false) => {
    if (!placeId && !placeName) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const params = {};
      if (placeId) params.placeId = placeId;
      else if (placeName) params.placeName = placeName;
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const resp = await axios.get(`${BACKEND_URL}/api/feedback`, { params, headers });
      const data = resp.data || [];
      setItems(data);
      setVisible(pageSize);
      if (!data || data.length === 0) setShowEmptyModal(true);
      else setShowEmptyModal(false);
    } catch (err) {
      setError(err?.response?.data?.error || err?.response?.data?.message || err.message || 'Failed to load feedback');
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [placeId, placeName, pageSize]);

  const gridItems = useMemo(() => items.slice(0, visible), [items, visible]);

  const openLightbox = (mediaList, idx) => {
    setLbItems(mediaList.map(m => ({ ...m, url: m.url }))); // keep server url path
    setLbIndex(idx);
    setLbOpen(true);
  };

  if (!placeId && !placeName) return null;

  const closeEmptyModal = () => setShowEmptyModal(false);

  return (
    <div>
      {loading && <div className="py-6">Loading feedback...</div>}
      {error && <div className="py-4 text-red-600">{error}</div>}
      {!loading && items.length === 0 && <div className="py-4 text-gray-600">No feedback yet for this place.</div>}

      {showEmptyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6 mx-4">
            <h3 className="text-lg font-semibold mb-2">Sorry</h3>
            <p className="text-sm text-gray-700 mb-4">Sorry, no feedback is available at the moment.</p>
            <div className="flex justify-end">
              <button onClick={closeEmptyModal} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Header with Refresh Button */}
      {!loading && items.length > 0 && (
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Feedback ({items.length})</h3>
            <p className="text-xs text-gray-500">Recent reviews from visitors</p>
          </div>
          <button
            onClick={() => fetchFeedback(true)}
            disabled={refreshing}
            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition disabled:opacity-50"
            title="Refresh feedback list"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gridItems.map((f) => (
          <article key={f._id} className="bg-white rounded-lg shadow p-4 hover:shadow-lg transition">
            <header className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-medium text-sm">
                  {f.author ? f.author[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <div className="text-sm font-semibold">{f.author || 'Anonymous'}</div>
                  <div className="text-xs text-gray-500">{timeAgo(f.createdAt)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Stars value={f.rating} />
              </div>
            </header>

            <div className="mt-3 text-sm text-gray-700 min-h-[48px]">{f.text}</div>

            {f.media && f.media.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {f.media.map((m, i) => (
                  <button key={`${f._id}-media-${i}`} onClick={() => openLightbox(f.media, i)} className="overflow-hidden rounded">
                    {m.type === 'video' ? (
                      <video className="w-full h-24 object-cover" muted>
                        <source src={`${BACKEND_URL}${m.url}`} />
                      </video>
                    ) : (
                      <img src={`${BACKEND_URL}${m.url}`} alt={f.placeName} className="w-full h-24 object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}

            <footer className="mt-3 flex items-center justify-between text-xs text-gray-500">
              <div>{f.placeName || 'Unknown place'}</div>
              <div>{new Date(f.createdAt).toLocaleDateString()}</div>
            </footer>
          </article>
        ))}
      </div>

      {visible < items.length && (
        <div className="mt-6 text-center">
          <button onClick={() => setVisible(v => v + pageSize)} className="px-4 py-2 bg-blue-600 text-white rounded">Load more</button>
        </div>
      )}

      <Lightbox
        open={lbOpen}
        items={lbItems}
        index={lbIndex}
        onClose={() => setLbOpen(false)}
        onPrev={() => setLbIndex(i => (i - 1 + lbItems.length) % lbItems.length)}
        onNext={() => setLbIndex(i => (i + 1) % lbItems.length)}
      />
    </div>
  );
};

export default FeedbackList;
