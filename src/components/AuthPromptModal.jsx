import React from 'react';

const AuthPromptModal = ({ open = false, onLogin = () => {}, onRegister = () => {} }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal="true" role="dialog">
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6 mx-4">
        <h3 className="text-lg font-semibold mb-2">Sign in to access Feedback</h3>
        <p className="text-sm text-gray-600 mb-4">You need to be signed in to view or submit feedback. Create an account or log in to continue.</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onLogin} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Login</button>
          <button onClick={onRegister} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-pink-500 text-white rounded-md">Register</button>
        </div>
      </div>
    </div>
  );
};

export default AuthPromptModal;
