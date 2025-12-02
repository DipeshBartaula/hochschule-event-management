import { Navigate, Route, Routes } from 'react-router-dom';
import AboutZia from './components/AboutZia';
import AboutUs from './page/AboutUs';
import AboutMahesh from './components/AboutMahesh';
import AboutDipesh from './components/AboutDipesh';
import AboutLong from './components/AboutLong';
import AboutAreeb from './components/AboutAreeb';
import AboutVenkat from './components/AboutVenkat';
import AboutPrit from './components/AboutPrit';
import JoinEvent from './page/JoinEvent';
import MyEvents from './page/MyEvents';
import EventsList from './page/EventsList';
import Chat from './page/Chat';
import ChatSelection from './page/ChatSelection';
import Login from './page/Login';
import AdminDashboard from './page/AdminDashboard';
import EventOwnerDashboard from './page/EventOwnerDashboard';
import ParticipantDashboard from './page/ParticipantDashboard';
import RequireRole from './components/RequireRole';

function App() {

  return (
    <>
    {/* <AboutZia/> */}
      <Routes>
        <Route path='/' element={<AboutUs/>}/>
        <Route path='/about-zia' element={<AboutZia/>}/>
        <Route path='/about-mahesh' element={<AboutMahesh/>}/>
        <Route path='/about-dipesh' element={<AboutDipesh/>}/>
        <Route path='/about-long' element={<AboutLong/>}/>
        <Route path='/about-areeb' element={<AboutAreeb/>}/>
        <Route path='/about-venkat' element={<AboutVenkat/>}/>
        <Route path='/about-prit' element={<AboutPrit/>}/>
        <Route path='/join-event' element={<JoinEvent/>}/>
        <Route path='/my-events' element={<MyEvents/>}/>
        <Route path='/events-list' element={<EventsList/>}/>
        <Route path='/chat-selection' element={<ChatSelection/>}/>
        <Route path='/chat' element={<Chat/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route
          path='/dashboard/admin'
          element={
            <RequireRole allowedRoles={['Admin']}>
              <AdminDashboard />
            </RequireRole>
          }
        />
        <Route
          path='/dashboard/event-owner'
          element={
            <RequireRole allowedRoles={['EventOwner']}>
              <EventOwnerDashboard />
            </RequireRole>
          }
        />
        <Route
          path='/dashboard/participant'
          element={
            <RequireRole allowedRoles={['Participant']}>
              <ParticipantDashboard />
            </RequireRole>
          }
        />
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </>
  )
}

export default App
