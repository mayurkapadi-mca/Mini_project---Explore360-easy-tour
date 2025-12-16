import { useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FeedbackList from '../components/FeedbackList';
import AuthPromptModal from '../components/AuthPromptModal';

const Feedback = () => {
  const [tab, setTab] = useState('share'); // 'share' | 'view'

  // share fields
  const [placeName, setPlaceName] = useState('');
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);

  // view fields
  const [searchPlace, setSearchPlace] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleFiles = (e) => {
    const incoming = Array.from(e.target.files || []);
    // accept images only and limit to 3 total
    const imageFiles = incoming.filter(f => f.type && f.type.startsWith('image/'));
    setFiles((prev) => {
      const combined = [...prev, ...imageFiles].slice(0, 3);
      return combined;
    });
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!placeName.trim()) {
      setMessage('Please enter the place name.');
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('placeName', placeName);
      if (author) fd.append('author', author);
      fd.append('rating', rating);
      fd.append('comment', text);
      files.forEach((f) => fd.append('media', f));

      // include auth token
      const token = localStorage.getItem('token');
      const resp = await axios.post('http://localhost:5051/api/feedback', fd, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: token ? `Bearer ${token}` : '' }
      });

      if (resp.data?.success) {
        setMessage('Feedback submitted — thank you!');
        setPlaceName(''); setAuthor(''); setRating(5); setText(''); setFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = null;
        // switch to view tab to show feedback including this one
        setTab('view');
        setSearchPlace(resp.data.feedback?.placeName || '');
      } else {
        setMessage('Submission failed');
      }
    } catch (err) {
      console.error('Feedback error', err);
      setMessage('Submission failed: ' + (err?.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <AuthPromptModal open={!user} onClose={() => {}} onLogin={() => navigate('/login')} onRegister={() => navigate('/register')} />
      {user && (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Feedback Center</h2>
          <div className="flex gap-2">
            <button onClick={() => setTab('share')} className={`px-3 py-1 rounded ${tab==='share' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}>Share Feedback</button>
            <button onClick={() => setTab('view')} className={`px-3 py-1 rounded ${tab==='view' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}>View Feedback</button>
          </div>
        </div>

        <div className="p-6">
          {tab === 'share' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Place name</label>
                  <input value={placeName} onChange={(e) => setPlaceName(e.target.value)} className="mt-1 block w-full border rounded-md p-2" placeholder="Name of the place (e.g., Eiffel Tower)" />
                </div>
                {/* placeId removed — we use place name instead; backend will create a place if needed */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Your name (optional)</label>
                  <input value={author} onChange={(e) => setAuthor(e.target.value)} className="mt-1 block w-full border rounded-md p-2" placeholder="Your name (or leave anonymous)" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Rating</label>
                  <select value={rating} onChange={(e) => setRating(e.target.value)} className="mt-1 block border rounded-md p-2">
                    {[5,4,3,2,1].map(v => <option key={v} value={v}>{v} star{v>1? 's':''}</option>)}
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Feedback</label>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} className="mt-1 block w-full border rounded-md p-2" placeholder="Share your experience and suggestions" />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Photos & Videos (optional)</label>
                  <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="mt-1" />
                  {files.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      {files.map((f, i) => (
                        <div key={i} className="border rounded overflow-hidden relative">
                          <img src={URL.createObjectURL(f)} alt={f.name} className="w-full h-28 object-cover" />
                          <button type="button" onClick={() => removeFile(i)} className="absolute top-1 right-1 bg-white/80 rounded-full p-1 text-xs">✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-2">
                  <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-md">{submitting ? 'Submitting...' : 'Submit Feedback'}</button>
                  {message && (
                    <div className="mt-3 text-sm text-green-700">{message}</div>
                  )}
                </div>
              </form>

              <div className="hidden lg:block p-4 bg-gray-50 rounded-md">
                <h4 className="font-semibold mb-2">Tips for good feedback</h4>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-2">
                  <li>Mention exact location and time of visit.</li>
                  <li>Add photos to help others identify the place.</li>
                  <li>Keep suggestions constructive and specific.</li>
                  <li>Respect privacy: avoid sharing personal data in public feedback.</li>
                </ul>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex gap-3 items-center mb-4">
                <input value={searchPlace} onChange={(e) => setSearchPlace(e.target.value)} placeholder="Search place name (e.g., Eiffel Tower)" className="flex-1 border rounded-md p-2" />
                <button onClick={() => {}} className="px-3 py-2 bg-blue-600 text-white rounded-md">Search</button>
              </div>
              <div>
                <FeedbackList placeName={searchPlace} />
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};

export default Feedback;
