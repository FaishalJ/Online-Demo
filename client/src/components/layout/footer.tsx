import { Link } from "wouter";
import { Facebook, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div data-testid="footer-company">
            <h3 className="text-xl font-bold mb-4" data-testid="footer-logo">
              HVAC Pro Shop
            </h3>
            <p className="text-gray-400 text-sm mb-4" data-testid="footer-description">
              Your trusted partner for professional HVAC equipment and parts. Serving contractors and facilities managers nationwide.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#facebook" 
                className="text-gray-400 hover:text-white transition-colors" 
                aria-label="Facebook"
                data-testid="link-facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="#twitter" 
                className="text-gray-400 hover:text-white transition-colors" 
                aria-label="Twitter"
                data-testid="link-twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a 
                href="#linkedin" 
                className="text-gray-400 hover:text-white transition-colors" 
                aria-label="LinkedIn"
                data-testid="link-linkedin"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          {/* Products Links */}
          <div data-testid="footer-products">
            <h4 className="font-semibold mb-4" data-testid="footer-products-title">
              Products
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/products?category=hvac-units" className="hover:text-white transition-colors" data-testid="link-hvac-units">
                  HVAC Units
                </Link>
              </li>
              <li>
                <Link href="/products?category=parts" className="hover:text-white transition-colors" data-testid="link-parts">
                  Parts & Components
                </Link>
              </li>
              <li>
                <Link href="/products?category=tools" className="hover:text-white transition-colors" data-testid="link-tools">
                  Tools & Equipment
                </Link>
              </li>
              <li>
                <Link href="/products?category=accessories" className="hover:text-white transition-colors" data-testid="link-accessories">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Support Links */}
          <div data-testid="footer-support">
            <h4 className="font-semibold mb-4" data-testid="footer-support-title">
              Support
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#contact" className="hover:text-white transition-colors" data-testid="link-contact">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#technical-support" className="hover:text-white transition-colors" data-testid="link-technical-support">
                  Technical Support
                </a>
              </li>
              <li>
                <a href="#installation-guides" className="hover:text-white transition-colors" data-testid="link-installation-guides">
                  Installation Guides
                </a>
              </li>
              <li>
                <a href="#warranty" className="hover:text-white transition-colors" data-testid="link-warranty">
                  Warranty
                </a>
              </li>
            </ul>
          </div>
          
          {/* Company Links */}
          <div data-testid="footer-company-links">
            <h4 className="font-semibold mb-4" data-testid="footer-company-title">
              Company
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#about" className="hover:text-white transition-colors" data-testid="link-about">
                  About Us
                </a>
              </li>
              <li>
                <a href="#careers" className="hover:text-white transition-colors" data-testid="link-careers">
                  Careers
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-white transition-colors" data-testid="link-privacy">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-white transition-colors" data-testid="link-terms">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400" data-testid="footer-copyright">
          <p>&copy; 2024 HVAC Pro Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
