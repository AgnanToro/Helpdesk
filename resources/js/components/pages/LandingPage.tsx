import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../layout/Footer';

// Header khusus landing page
const LandingHeader: React.FC = () => (
  <header className="w-full bg-blue-900 text-white py-3 px-6 flex items-center fixed top-0 left-0 z-30 shadow-lg animate-fade-in">
    <div className="flex items-center space-x-3">
      <img src="/foto/polda.png" alt="Logo POLDA" className="w-10 h-10 object-contain" />
      <span className="font-bold text-lg">Helpdesk TIK Polda Jateng</span>
    </div>
  </header>
);

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex flex-col bg-white relative">
      <LandingHeader />
      {/* Background putih untuk seluruh viewport */}
      <div className="absolute inset-0 -z-10 bg-white" />
      

      
      {/* Animated Floating Bubbles */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Large Bubbles */}
        <div className="absolute top-20 left-16 w-16 h-16 bg-blue-200/30 rounded-full animate-float-slow"></div>
        <div className="absolute top-32 right-24 w-12 h-12 bg-indigo-200/25 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-32 left-24 w-20 h-20 bg-cyan-200/20 rounded-full animate-float-slow"></div>
        <div className="absolute bottom-16 right-16 w-14 h-14 bg-sky-200/30 rounded-full animate-float-fast"></div>
        
        {/* Medium Bubbles */}
        <div className="absolute top-48 left-1/2 w-10 h-10 bg-blue-300/25 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-48 right-1/3 w-8 h-8 bg-indigo-300/30 rounded-full animate-float-slow"></div>
        <div className="absolute top-24 right-1/3 w-12 h-12 bg-cyan-300/20 rounded-full animate-float-fast"></div>
        <div className="absolute bottom-24 left-1/3 w-6 h-6 bg-sky-300/35 rounded-full animate-float-medium"></div>
        
        {/* Small Bubbles */}
        <div className="absolute top-8 left-1/3 w-4 h-4 bg-blue-400/40 rounded-full animate-float-fast"></div>
        <div className="absolute bottom-8 left-16 w-6 h-6 bg-indigo-400/30 rounded-full animate-float-slow"></div>
        <div className="absolute top-64 right-16 w-8 h-8 bg-cyan-400/25 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-64 right-1/2 w-10 h-10 bg-sky-400/20 rounded-full animate-float-fast"></div>
        
        {/* Extra Small Bubbles */}
        <div className="absolute top-40 left-8 w-3 h-3 bg-blue-500/45 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-40 right-8 w-5 h-5 bg-indigo-500/35 rounded-full animate-float-slow"></div>
        <div className="absolute top-56 right-8 w-4 h-4 bg-cyan-500/40 rounded-full animate-float-fast"></div>
        <div className="absolute bottom-56 left-8 w-7 h-7 bg-sky-500/25 rounded-full animate-float-medium"></div>
        
        {/* Additional floating bubbles for fullness */}
        <div className="absolute top-12 right-12 w-9 h-9 bg-blue-100/30 rounded-full animate-float-slow"></div>
        <div className="absolute bottom-12 left-12 w-11 h-11 bg-indigo-100/25 rounded-full animate-float-fast"></div>
        <div className="absolute top-36 left-36 w-5 h-5 bg-cyan-100/35 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-36 right-36 w-6 h-6 bg-sky-100/20 rounded-full animate-float-slow"></div>
      </div>
      
      <main className="flex flex-1 items-center justify-center relative z-20 pt-16 pb-32 md:pb-20 px-4">
        <div className="flex flex-col items-center w-full max-w-lg gap-4 md:gap-6">
          {/* Logo POLDA tanpa background circle */}
          <div className="flex justify-center animate-bounce">
            <img src="/foto/polda.png" alt="Logo POLDA" className="h-20 w-20 object-contain" />
          </div>
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-extrabold text-blue-900 animate-slide-up text-center drop-shadow-sm px-2">
            Helpdesk TIK Polda Jateng
          </h1>
          <div className="max-w-2xl px-4">
            <p className="text-base md:text-lg lg:text-xl text-blue-700 leading-relaxed animate-slide-up text-center font-medium drop-shadow-sm">
              Sistem Layanan Aduan Internal untuk Optimalisasi Layanan Teknologi
              Informasi dan Komunikasi di Kepolisian Daerah Jawa Tengah
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center space-x-2 md:space-x-3 bg-gradient-to-r from-blue-900 to-blue-800 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-bold text-sm md:text-base lg:text-lg hover:from-blue-800 hover:to-blue-700 transition-all duration-300 shadow-2xl hover:shadow-blue-500/25 transform hover:-translate-y-2 hover:scale-105 border border-blue-700 mt-6 mb-8"
          >
            <span>Mulai Layanan</span>
            <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};