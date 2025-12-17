import React, { useEffect, useState } from "react";
import { FaCoffee, FaUserFriends } from "react-icons/fa";
import { getSidebarItems } from "../config/sidebarConfig";
import { useAuth } from "../context/AuthProvider";
import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import MyEventsList from "../components/dashboard/MyEventsList";
import CoffeeBuddy from "../components/dashboard/CoffeeBuddy";
import CoffeeBuddyNotification from "../components/dashboard/CoffeeBuddyNotification";
import { useLocation, useSearchParams } from "react-router-dom";
import apiService from "../services/api";
import ChatContainer from "../features/chat/components/ChatContainer";

const UserDashboard = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialView = searchParams.get('tab') || location.state?.activeView || "my-events";

  const [activeView, setActiveView] = useState(initialView);
  const [activeChatData, setActiveChatData] = useState(
    location.state?.chatData || null
  );

  useEffect(() => {
    const currentTab = searchParams.get('tab');
    if (currentTab && currentTab !== activeView) {
      setActiveView(currentTab);
    }
  }, [searchParams]);

  useEffect(() => {
    setSearchParams({ tab: activeView });
  }, [activeView, setSearchParams]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMatchPopup, setShowMatchPopup] = useState(false);
  const [matchedEvent, setMatchedEvent] = useState(null);
  const [targetChatId, setTargetChatId] = useState(null);

  useEffect(() => {
    if (activeView !== 'coffee') return;

    const fetchMatch = async () => {
      await new Promise(resolve => setTimeout(resolve, 5000));

      try {
        const events = await apiService.getEvents();
        if (events && events.length > 0) {
          const randomEvent = events[Math.floor(Math.random() * events.length)];
          setMatchedEvent(randomEvent);
          setNotificationCount(1);
        }
      } catch (error) {
        console.error("Failed to fetch match suggestion", error);
      }
    };

    fetchMatch();
    return () => { };
  }, [activeView]);

  const handleToggleNotifications = () => {
    setShowNotifications(prev => !prev);
  };

  const handleNotificationClick = () => {
    setShowNotifications(false);
    setNotificationCount(0);
    setShowMatchPopup(true);
  };

  const userMenuItems = getSidebarItems(user);

  useEffect(() => {
    console.log('Location state changed:', location.state);
    
    if (location.state?.activeView) {
      setActiveView(location.state.activeView);
      console.log('Setting activeView to:', location.state.activeView);
    }
    
    if (location.state?.targetChatId) {
      setTargetChatId(location.state.targetChatId);
      console.log('Setting targetChatId to:', location.state.targetChatId);
    }
    
    if (location.state?.chatData) {
      setActiveChatData(location.state.chatData);
      console.log('Setting chatData to:', location.state.chatData);
    }
  }, [location.state]);

  const handleOpenPrivateChat = (chatData) => {
    setActiveChatData(chatData);
    setSelectedEvent(null);
    setTargetChatId(null);
    setActiveView("private-chat");
  };

  const handleOpenEventChat = (eventData) => {
    setTargetChatId(eventData.chatGroupId);
    setSelectedEvent(eventData);
    setActiveChatData(null);
    setActiveView("event-chat");
  };

  const handleBackFromChat = () => {
    setTargetChatId(null);
    setSelectedEvent(null);
    setActiveView("my-events");
  };

  const renderContent = () => {
    switch (activeView) {
      case "my-events":
        return (
          <MyEventsList
            userId={user?.user_id}
            onOpenEventChat={handleOpenEventChat}
            searchTerm={searchTerm}
          />
        );

      case "event-chat":
        return selectedEvent ? (
          <ChatContainer user={user}
            targetChatId={targetChatId}
            onBack={handleBackFromChat}/>
        ) : (
          <MyEventsList
            userId={user?.user_id}
            onOpenEventChat={handleOpenEventChat}
            searchTerm={searchTerm}
          />
        );

      case "inbox":
        return <ChatContainer user={user}/>;

      case "private-chat":
        return <ChatContainer user={user} targetChatId={targetChatId}/>;

      case "coffee":
        return <CoffeeBuddy />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <FaUserFriends size={48} className="mb-4 text-gray-300" />
            <p className="text-lg">Select an item from the menu</p>
          </div>
        );
    }
  };
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans text-gray-900">
      {showMatchPopup && (
        <CoffeeBuddyNotification
          event={matchedEvent}
          onClose={() => setShowMatchPopup(false)}
          onConnect={() => {
            setShowMatchPopup(false);
            setActiveView("coffee");
          }}
        />
      )}

      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        menuItems={userMenuItems}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <DashboardHeader
          user={user}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          notificationCount={notificationCount}
          showNotifications={showNotifications}
          onToggleNotifications={handleToggleNotifications}
          onNotificationClick={handleNotificationClick}
        />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
};
export default UserDashboard;
