import { Link, useNavigate } from "react-router-dom";

export default function ChatSelection() {
  const navigate = useNavigate();

  const handleJoinChat = (userId) => {
    navigate(`/chat?userId=${userId}`);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-8">
          Event Chat
        </h1>

        <div className="bg-gray-800 rounded-2xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">
            Select a User to Join Chat
          </h2>

          <div className="space-y-6">
            <button
              onClick={() => handleJoinChat(1)}
              className="w-full py-4 px-6 bg-indigo-600 border-2 border-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 hover:border-indigo-700 transition-colors text-lg"
            >
              Join as User 1
            </button>

            <button
              onClick={() => handleJoinChat(2)}
              className="w-full py-4 px-6 bg-blue-600 border-2 border-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 hover:border-blue-700 transition-colors text-lg"
            >
              Join as User 2
            </button>
          </div>

          <div className="mt-8 p-4 bg-gray-700 rounded-lg">
            <p className="text-gray-300 text-center">
              Select which user account you want to use for this chat session.
            </p>
          </div>
        </div>
        <div className="mt-8 max-w-5xl mx-auto text-center">
          <Link
            to="/"
            className="inline-block px-6 py-2 bg-indigo-500 text-white font-semibold rounded-full shadow-md hover:bg-indigo-600 transition"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
