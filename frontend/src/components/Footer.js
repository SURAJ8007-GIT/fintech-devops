import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <div className="footer">

      <div className="footer-links">

        <Link to="/about">About Us</Link>
        <Link to="/blogs">Blogs</Link>
        <Link to="/contact">Contact Us</Link>

      </div>

      <p>© 2026 GROWWEALTH – Smart Wealth Intelligence</p>

    </div>
  );
}

export default Footer;