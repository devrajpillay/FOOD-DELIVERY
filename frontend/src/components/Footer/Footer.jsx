// import React from 'react'
import { assets } from '../../assets/assets'
import './Footer.css'

const Footer = () => {
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
            {/* <img src={assets.hiccups} alt="" /> */}
            <p> Lorem, ipsum dolor sit amet consectetur adipisicing elit. Aliquam maxime provident, maiores itaque repellendus cupiditate? Recusandae laboriosam necessitatibus perferendis animi rerum quidem expedita, repellat architecto, repudiandae id nemo earum culpa? </p>
       <div className="footer-social-icons">
<img src={assets.facebook_icon} alt="" />
<img src={assets.twitter_icon} alt="" />
<img src={assets.linkedin_icon} alt="" />
</div>
        </div>
        <div className="footer-content-center">
          <h2>COMPANY</h2>
          <ul>
            <li>HOME</li>
            <li>ABOUT US</li>
            <li>DELIVERY</li>
            <li>PRIVACY POLICY</li>
          </ul>
        </div>
        <div className="footer-content-right">
          <h2>GET IN TOUCH</h2>
          <ul>
            <li>+91 8080710660</li>
            <li>contact@devvpillay.com</li>
          </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright"> 
      © 2024 Devv. All rights reserved.
      </p>
    </div>
  )
}

export default Footer
