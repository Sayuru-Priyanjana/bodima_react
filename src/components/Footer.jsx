import React from 'react';
import { FiHome, FiUser, FiSettings, FiHelpCircle, FiPhone, FiMail, FiInstagram, FiTwitter, FiFacebook, FiLinkedin, FiMapPin } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import styles from './styles/Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.dashboardFooter}>
      <div className={styles.footerContent}>
        <div className={styles.footerSection}>
          <div className={styles.logoContainer}>
            <div className={styles.logoIcon}>
              <FiHome className={styles.icon} />
            </div>
            <h1 className={styles.logoText}>Bodima</h1>
          </div>
          <p className={styles.footerDescription}>
            Your trusted platform for finding and listing student accommodations since 2023.
          </p>
          <div className={styles.socialLinks}>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <FiFacebook className={styles.socialIcon} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <FiInstagram className={styles.socialIcon} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <FiTwitter className={styles.socialIcon} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <FiLinkedin className={styles.socialIcon} />
            </a>
          </div>
        </div>
        
        <div className={styles.footerSection}>
          <h3 className={styles.footerHeading}>Quick Links</h3>
          <ul className={styles.footerLinks}>
            <li>
              <Link to="/">
                <FiHome className={styles.linkIcon} />
                Home
              </Link>
            </li>
            <li>
              <Link to="/find-dorms">
                <FiHome className={styles.linkIcon} />
                Find Dorms
              </Link>
            </li>
            <li>
              <Link to="/my-places">
                <FiSettings className={styles.linkIcon} />
                My Properties
              </Link>
            </li>
            <li>
              <Link to="/help">
                <FiHelpCircle className={styles.linkIcon} />
                Help Center
              </Link>
            </li>
            <li>
              <Link to="/about">
                <FiUser className={styles.linkIcon} />
                About Us
              </Link>
            </li>
          </ul>
        </div>
        
        <div className={styles.footerSection}>
          <h3 className={styles.footerHeading}>Contact Us</h3>
          <ul className={styles.contactInfo}>
            <li>
              <FiPhone className={styles.contactIcon} />
              <span>+94 77 123 4567</span>
            </li>
            <li>
              <FiMail className={styles.contactIcon} />
              <span>contact@bodima.lk</span>
            </li>
            <li>
              <FiMapPin className={styles.contactIcon} />
              <span>123 University Road, Colombo 03, Sri Lanka</span>
            </li>
          </ul>
          
          <div className={styles.newsletter}>
            <h4>Subscribe to Newsletter</h4>
            <div className={styles.newsletterForm}>
              <input 
                type="email" 
                placeholder="Your email address" 
                className={styles.newsletterInput}
              />
              <button className={styles.newsletterButton}>Subscribe</button>
            </div>
          </div>
        </div>
      </div>
      
      <div className={styles.footerBottom}>
        <p>© {new Date().getFullYear()} Bodima. All rights reserved.</p>
        <div className={styles.legalLinks}>
          <Link to="/privacy">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms">Terms of Service</Link>
          <span>•</span>
          <Link to="/cookies">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;