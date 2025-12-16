import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-yellow-50">
      <header className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-pink-500 to-yellow-400">Explore360</h1>
          <p className="mt-4 text-lg text-gray-700 max-w-2xl mx-auto">
            Discover curated places, beautiful photo guides and interactive maps. Sign up to save favourites and join the community.
          </p>

          <div className="mt-8 flex justify-center gap-4">
            {user ? (
              <Link to="/home" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-pink-500 text-white rounded-lg shadow-lg hover:scale-105 transform transition">
                Open Map Services
              </Link>
            ) : (
              <>
                <Link to="/register" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-pink-500 text-white rounded-lg shadow-lg hover:scale-105 transform transition">
                  Get Started
                </Link>
                <Link to="/login" className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg bg-white text-indigo-700 hover:shadow-md">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Your travel guide in one place</h2>
              <p className="mt-4 text-gray-700">Interactive maps, curated places, photo galleries and community feedback — everything you need to plan memorable trips.</p>

              <ul className="mt-6 space-y-3 text-gray-800">
                <li>• Beautiful curated photos and travel tips</li>
                <li>• Interactive maps and nearby recommendations</li>
                <li>• Community reviews and saved favourites</li>
              </ul>
            </div>

            <div>
              <div className="rounded-lg overflow-hidden shadow-lg grid grid-cols-2 gap-2">
                <img src="/assets/hero1.jpg" alt="Travel" className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1505765051584-8c7f1f3b2d1a?auto=format&fit=crop&w=800&q=80'}} />
                <img src="/assets/hero2.jpg" alt="City" className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80'}} />
                <img src="/assets/hero3.jpg" alt="Beach" className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=800&q=80'}} />
                <img src="/assets/hero4.jpg" alt="Mountains" className="w-full h-40 object-cover" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80'}} />
              </div>
            </div>
          </div>
        </div>
      </section>

      

      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-2xl font-bold text-gray-900">About</h3>
          <p className="mt-4 text-gray-600">Explore360 is a lightweight tourism web app designed to help travelers discover interesting places using open map data and community feedback.</p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-indigo-50 rounded-lg">
              <h4 className="font-semibold">Maps</h4>
              <p className="mt-2 text-sm text-gray-700">Interactive maps powered by open-source maps.</p>
            </div>
            <div className="p-6 bg-pink-50 rounded-lg">
              <h4 className="font-semibold">Places</h4>
              <p className="mt-2 text-sm text-gray-700">Curated place cards with photos and reviews.</p>
            </div>
            <div className="p-6 bg-yellow-50 rounded-lg">
              <h4 className="font-semibold">Community</h4>
              <p className="mt-2 text-sm text-gray-700">Leave feedback and help others plan trips.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 text-center text-sm text-gray-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p>Contact: support@explore360.local</p>
          <p className="mt-2">© {new Date().getFullYear()} Explore360</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
