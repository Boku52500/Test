import React from 'react';
import { Instagram, Facebook, Twitter, Mail, MapPin, Phone, Heart, ShoppingBag, Truck, Award, Sparkles } from 'lucide-react';
import LogoBlack from '/assets/logoblack.png';

export default function Footer() {

  return (
    <footer className="bg-white text-black py-16 fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 py-12 border-b border-gray-200">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Truck className="w-12 h-12 text-black" />
            </div>
            <h3 className="text-sm font-semibold text-black mb-2 tracking-wider uppercase">WORLDWIDE SHIPPING</h3>
            <p className="text-gray-600 text-sm">DELIVERING TO YOUR DOORSTEP</p>
          </div>
          
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Sparkles className="w-12 h-12 text-black" />
            </div>
            <h3 className="text-sm font-semibold text-black mb-2 tracking-wider uppercase">PREMIUM MATERIALS</h3>
            <p className="text-gray-600 text-sm">FINEST QUALITY MATERIALS SELECTED</p>
          </div>
          
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Award className="w-12 h-12 text-black" />
            </div>
            <h3 className="text-sm font-semibold text-black mb-2 tracking-wider uppercase">ETHICALLY MADE</h3>
            <p className="text-gray-600 text-sm">CRAFTED WITH CARE AND RESPONSIBILITY</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 stagger-animation">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="mb-6">
              <img src={LogoBlack} alt="OddMuse" className="h-12 mb-4" />
              <p className="text-gray-600 text-lg leading-relaxed max-w-md">
                Discover unique fashion pieces that express your individual style. 
                Where creativity meets elegance.
              </p>
            </div>
            
            {/* Social Media */}
            <div className="flex space-x-4">
              <a
                href="https://www.instagram.com/sseenstudios/"
                className="bg-black hover:bg-pink-600 p-3 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <Instagram className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="bg-black hover:bg-red-500 p-3 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <Heart className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="bg-black hover:bg-black/70 p-3 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <ShoppingBag className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-black">Quick Links</h4>
            <ul className="space-y-3">
              <li><a href="#home" className="text-gray-600 hover:text-black smooth-transition animated-underline">Home</a></li>
              <li><a href="#shop" className="text-gray-600 hover:text-black smooth-transition animated-underline">Shop</a></li>
              <li><a href="#about" className="text-gray-600 hover:text-black smooth-transition animated-underline">About Us</a></li>
              <li><a href="#contact" className="text-gray-600 hover:text-black smooth-transition animated-underline">Contact</a></li>
              <li><a href="#" className="text-gray-600 hover:text-black smooth-transition animated-underline">Size Guide</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-black">Get in Touch</h4>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gray-600" />
                <span className="text-gray-600">hello@oddmuse.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-600" />
                <span className="text-gray-600">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-gray-600" />
                <span className="text-gray-600">New York, NY</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-300 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-600 text-sm">
              &copy; 2025 OddMuse. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-600 hover:text-black smooth-transition">Privacy Policy</a>
              <a href="#" className="text-gray-600 hover:text-black smooth-transition">Terms of Service</a>
              <a href="#" className="text-gray-600 hover:text-black smooth-transition">Returns</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
