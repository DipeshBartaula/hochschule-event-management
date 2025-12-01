import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Banner from './components/Banner'
import EventsWithChat from './features/events/pages/EventWithChat'

function App() {

  return (
    <>
      {/* <Navbar />
      <Banner /> */}
      <EventsWithChat />
    </>
  )
}

export default App
