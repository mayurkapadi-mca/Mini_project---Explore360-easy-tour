import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, notification } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <>
      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 right-4 px-4 py-3 rounded-lg text-white font-medium shadow-lg z-50 bg-green-500">
          {notification.message}
        </div>
      )}
      
      {/* Auth Status Bar */}
      {user && (
        <div className="bg-gray-900 text-white px-4 py-2 text-sm">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <span className="flex items-center gap-2">
              <User size={16} />
              Logged in as <strong className="text-gray-100">{user.name || user.email}</strong>
            </span>
          </div>
        </div>
      )}
      
      <nav className="fixed inset-x-0 top-0 bg-gray-900 shadow-md z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="text-2xl font-extrabold">
                <span className="uppercase text-blue-400 drop-shadow-[0_4px_10px_rgba(15,23,42,0.6)]">Explore-360</span>
              </Link>
            </div>
            
            {/* Desktop Menu */}
              <div className="hidden md:flex items-center space-x-4">
              <Link to="/" className="text-gray-100 hover:text-gray-300 px-3 py-2 rounded-md transition">
                Home
              </Link>
              <Link to="/feedback" className="text-gray-100 hover:text-indigo-300 px-3 py-2 rounded-md transition">
                Feedback
              </Link>

              {user ? (
                <>
                  <button
                    onClick={handleLogout}
                    className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 font-medium flex items-center gap-2 transition shadow-sm"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-100 hover:text-indigo-300 px-3 py-2 rounded-md transition">
                    Login
                  </Link>
                  
                  <Link
                    to="/register"
                    className="inline-flex items-center px-4 py-2 rounded-md bg-gradient-to-r from-indigo-600 to-pink-500 text-white font-medium shadow-md hover:from-indigo-700 hover:to-pink-600 transition"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-gray-700 hover:text-blue-600"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
            <div className="md:hidden bg-gray-900/95 backdrop-blur-md">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link
                to="/"
                className="block text-white hover:text-gray-300 px-3 py-2 rounded-md transition"
                onClick={() => setIsOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/feedback"
                className="block text-white hover:text-indigo-200 px-3 py-2 rounded-md transition"
                onClick={() => setIsOpen(false)}
              >
                Feedback
              </Link>

              {user ? (
                <>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left bg-red-600 text-white hover:bg-red-700 px-3 py-2 rounded-md font-medium flex items-center gap-2 transition shadow-sm"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block text-white hover:text-indigo-300 px-3 py-2 rounded-md transition"
                    onClick={() => setIsOpen(false)}
                  >
                    Login
                  </Link>
                  
                  <Link
                    to="/register"
                    className="block bg-gradient-to-r from-indigo-600 to-pink-500 text-white px-3 py-2 rounded-md mt-2 text-center font-medium transition shadow-md"
                    onClick={() => setIsOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
            </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;