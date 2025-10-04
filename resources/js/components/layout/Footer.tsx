import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-blue-900 text-white py-4 w-full fixed left-0 bottom-0 z-20">
      <div className="container mx-auto px-4">
        {/* Mobile Layout - Centered */}
        <div className="flex flex-col items-center justify-center space-y-3 md:hidden">
          <div className="flex items-center space-x-3">
            <img src="/foto/polda.png" alt="Logo POLDA" className="w-6 h-6 object-contain" />
            <div className="text-center">
              <h3 className="font-semibold text-sm">Polda Jawa Tengah</h3>
              <p className="text-xs text-blue-100">Melindungi dan Melayani</p>
            </div>
          </div>
          <p className="text-xs text-blue-100 text-center leading-tight">
            © 2025 Kepolisian Daerah Jawa Tengah<br />
            Semua hak dilindungi undang-undang
          </p>
        </div>

        {/* Desktop Layout - Horizontal */}
        <div className="hidden md:flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src="/foto/polda.png" alt="Logo POLDA" className="w-10 h-10 object-contain" />
            <div>
              <h3 className="font-semibold">Polda Jawa Tengah</h3>
              <p className="text-sm text-blue-100">Melindungi dan Melayani</p>
            </div>
          </div>
          <p className="text-sm text-blue-100">
            © 2025 Kepolisian Daerah Jawa Tengah | Semua hak dilindungi undang-undang
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
