import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Coffee,
  Heart,
  Users,
  MapPin,
  Calendar,
  Sparkles,
  MessageCircle,
  UserPlus,
  Loader2,
  Target,
  TrendingUp,
  CheckCircle2,
  Clock,
  X,
  ArrowRight,
} from "lucide-react";
import {
  getMyProfile,
  getMatches,
  sendConnectionRequest,
  getConnections,
  getRequests,
  respondToRequest,
} from "../../lib/coffeeBuddiesApi";

export default function CoffeeBuddy() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [connections, setConnections] = useState([]);
  const [requests, setRequests] = useState({ sent: [], received: [] });
  const [activeTab, setActiveTab] = useState("matches");
  const [sendingRequest, setSendingRequest] = useState(null);
  const [showOnboardingPrompt, setShowOnboardingPrompt] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const profileData = await getMyProfile().catch(() => null);

      if (!profileData) {
        // No profile exists, show onboarding prompt
        setShowOnboardingPrompt(true);
        setLoading(false);
        return;
      }

      // Profile exists, load data
      const [matchesData, connectionsData, requestsData] = await Promise.all([
        getMatches().catch(() => []),
        getConnections().catch(() => []),
        getRequests().catch(() => ({ sent: [], received: [] })),
      ]);

      setProfile(profileData);
      setMatches(matchesData);
      setConnections(connectionsData);
      setRequests(requestsData);
      setShowOnboardingPrompt(false);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load Coffee Buddies data");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendRequest(userId, message) {
    setSendingRequest(userId);
    try {
      await sendConnectionRequest(userId, message);
      toast.success("Connection request sent!");
      await loadData();
    } catch (error) {
      console.error("Error sending request:", error);
      toast.error(error.response?.data?.message || "Failed to send request");
    } finally {
      setSendingRequest(null);
    }
  }

  async function handleRespondRequest(requestId, action) {
    try {
      await respondToRequest(requestId, action);
      toast.success(
        action === "accept" ? "Request accepted!" : "Request rejected"
      );
      await loadData();
    } catch (error) {
      console.error("Error responding to request:", error);
      toast.error("Failed to respond to request");
    }
  }

  if (showOnboardingPrompt) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
            <Coffee className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Welcome to Coffee Buddies!
          </h2>
          <p className="text-gray-600 mb-6">
            Find your perfect event companions! Create your profile to get
            matched with like-minded people attending the same events.
          </p>
          <button
            onClick={() => navigate("/coffee-buddies/onboarding")}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all font-medium mb-3"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
            <Coffee className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Coffee Buddies</h2>
            <p className="text-gray-600">Find your perfect event companions</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("matches")}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTab === "matches"
              ? "text-emerald-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            Matches
            {matches.length > 0 && (
              <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full text-xs">
                {matches.length}
              </span>
            )}
          </div>
          {activeTab === "matches" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("connections")}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTab === "connections"
              ? "text-emerald-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Connections
            {connections.length > 0 && (
              <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full text-xs">
                {connections.length}
              </span>
            )}
          </div>
          {activeTab === "connections" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("requests")}
          className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
            activeTab === "requests"
              ? "text-emerald-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Requests
            {requests.received.length > 0 && (
              <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs">
                {requests.received.length}
              </span>
            )}
          </div>
          {activeTab === "requests" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
          )}
        </button>
      </div>

      {activeTab === "matches" && (
        <MatchesTab
          matches={matches}
          onSendRequest={handleSendRequest}
          sendingRequest={sendingRequest}
        />
      )}

      {activeTab === "connections" && (
        <ConnectionsTab connections={connections} />
      )}

      {activeTab === "requests" && (
        <RequestsTab requests={requests} onRespond={handleRespondRequest} />
      )}
    </div>
  );
}

function MatchesTab({ matches, onSendRequest, sendingRequest }) {
  if (matches.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Target className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No matches yet
        </h3>
        <p className="text-gray-600">
          We're looking for your perfect event buddies. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {matches.map((match) => (
        <MatchCard
          key={match.user.user_id}
          match={match}
          onSendRequest={onSendRequest}
          isSending={sendingRequest === match.user.user_id}
        />
      ))}
    </div>
  );
}

function MatchCard({ match, onSendRequest, isSending }) {
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [message, setMessage] = useState("Hi! Would love to connect!");

  function handleConnect() {
    setShowMessageModal(true);
  }

  function handleSend() {
    onSendRequest(match.user.user_id, message);
    setShowMessageModal(false);
    setMessage("");
  }

  function handleCancel() {
    setShowMessageModal(false);
    setMessage("");
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow relative flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {match.user.full_name}
          </h3>
          <p className="text-sm text-gray-500">{match.user.email}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1 text-emerald-600">
            <TrendingUp className="w-4 h-4" />
            <span className="text-lg font-bold">{match.matchScore}%</span>
          </div>
          <span className="text-xs text-gray-500">Match</span>
        </div>
      </div>

      {match.hasUpcomingEventOverlap && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
          <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                Attending {match.sharedUpcomingEvents.length} same event
                {match.sharedUpcomingEvents.length > 1 ? "s" : ""}!
              </p>
              <div className="mt-2 space-y-1">
                {match.sharedUpcomingEvents.map((event) => (
                  <div
                    key={event.event_id}
                    className="flex items-center gap-2 text-xs text-emerald-700"
                  >
                    <Calendar className="w-3 h-3" />
                    <span>{event.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {match.profile.bio && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">
          {match.profile.bio}
        </p>
      )}
      {match.sharedCategories.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">
            Shared Interests
          </p>
          <div className="flex flex-wrap gap-1.5">
            {match.sharedCategories.map((category, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-medium"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      )}

      {match.sharedTags.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-700 mb-2">
            Shared Tags
          </p>
          <div className="flex flex-wrap gap-1.5">
            {match.sharedTags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {match.profile.location_preference && (
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
          <MapPin className="w-4 h-4" />
          <span>{match.profile.location_preference}</span>
        </div>
      )}

      <div className="mt-auto">
        {match.connectionStatus === "Accepted" ? (
          <button
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-100 text-emerald-700 rounded-lg cursor-default text-sm font-medium"
            disabled
          >
            <CheckCircle2 className="w-4 h-4" />
            Connected
          </button>
        ) : match.connectionStatus === "Pending" ? (
          <button
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-yellow-100 text-yellow-700 rounded-lg cursor-default text-sm font-medium"
            disabled
          >
            <Clock className="w-4 h-4" />
            {match.isSender ? "Request Sent" : "Request Received"}
          </button>
        ) : match.connectionStatus === "Rejected" ? (
          <button
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-500 rounded-lg cursor-default text-sm font-medium"
            disabled
          >
            <X className="w-4 h-4" />
            Not Available
          </button>
        ) : (
          <button
            onClick={handleConnect}
            disabled={isSending}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-70 disabled:cursor-not-allowed transition-all text-sm font-medium"
          >
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Connect
              </>
            )}
          </button>
        )}
      </div>

      {showMessageModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  Connect with {match.user.full_name}
                </h3>
                <p className="text-sm text-gray-500">
                  Add a personalized message
                </p>
              </div>
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! I noticed we share some interests. Would love to connect and chat about upcoming events!"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
              rows={3}
              maxLength={250}
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
              {message.length}/250
            </p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={isSending}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-70 transition-all text-sm font-medium"
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ConnectionsTab({ connections }) {
  const navigate = useNavigate();

  if (connections.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Users className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No connections yet
        </h3>
        <p className="text-gray-600">
          Start connecting with your matches to build your event community!
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {connections.map((connection) => (
        <div
          key={connection.user.user_id}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {connection.user.full_name}
              </h3>
              <p className="text-sm text-gray-500">{connection.user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>
              Connected {new Date(connection.connected_at).toLocaleDateString()}
            </span>
          </div>

          <button
            onClick={() => navigate("/user-dashboard?tab=inbox")}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all text-sm font-medium"
          >
            <MessageCircle className="w-4 h-4" />
            Start Chat
          </button>
        </div>
      ))}
    </div>
  );
}

function RequestsTab({ requests, onRespond }) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          Received Requests
        </h3>
        {requests.received.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-600">No pending requests</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {requests.received.map((request) => (
              <div
                key={request.request_id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {request.Sender.User.full_name}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {request.Sender.User.email}
                    </p>
                  </div>
                </div>

                {request.message && (
                  <p className="text-sm text-gray-600 mb-4 italic">
                    "{request.message}"
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => onRespond(request.request_id, "accept")}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all text-sm font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Accept
                  </button>
                  <button
                    onClick={() => onRespond(request.request_id, "reject")}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all text-sm font-medium"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">Sent Requests</h3>
        {requests.sent.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-600">No sent requests</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {requests.sent.map((request) => (
              <div
                key={request.request_id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {request.Receiver.User.full_name}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {request.Receiver.User.email}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                    Pending
                  </span>
                </div>

                {request.message && (
                  <p className="text-sm text-gray-600 italic">
                    "{request.message}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
