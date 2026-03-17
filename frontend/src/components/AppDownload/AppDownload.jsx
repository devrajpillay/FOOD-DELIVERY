// import React from 'react'
import { assets } from '../../assets/assets'
import './AppDownload.css'
const AppDownload = () => { 
  return (
    <div className='app-download' id='app-download'>
      <h2>For Better Experience Download</h2>
      <p>HICCUP App</p>
      <div className="app-download-platforms">
        <img src={assets.play_store} alt="" />
        <img src={assets.app_store} alt="" />
      </div>
    </div>
  )
} 

export default AppDownload
