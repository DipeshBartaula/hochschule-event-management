import { Route, Routes } from 'react-router-dom'
import AboutZia from './components/AboutZia'
import AboutUs from './page/AboutUs'
import AboutMahesh from './components/AboutMahesh'
import AboutDipesh from './components/AboutDipesh'
import AboutLong from './components/AboutLong'
import AboutAreeb from './components/AboutAreeb'
import AboutVenkat from './components/AboutVenkat'
import AboutPrit from './components/AboutPrit'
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
      </Routes>
    </>
  )
}

export default App
