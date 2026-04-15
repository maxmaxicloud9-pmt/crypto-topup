import { Zap, Globe, Shield, Bitcoin, DollarSign, CheckCircle, Smartphone, ArrowRight } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: <Zap className="h-6 w-6" />,
      title: 'Instant Delivery',
      description: 'Airtime delivered in 2-5 seconds',
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: 'Global Coverage',
      description: '150+ countries supported',
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: 'Secure Payments',
      description: 'Non-custodial crypto payments',
    },
    {
      icon: <Bitcoin className="h-6 w-6" />,
      title: 'Multiple Currencies',
      description: 'BTC, Lightning, USDC supported',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-r from-[#F7931A] to-[#FFB347] rounded-lg">
              <Zap className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold">CryptoTopUp</h1>
          </div>
          <button className="px-4 py-2 bg-gradient-to-r from-[#F7931A] to-[#FFB347] rounded-lg font-semibold hover:opacity-90 transition-opacity">
            Connect Wallet
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-[#F7931A] via-[#2775CA] to-[#10B981] bg-clip-text text-transparent">
            Recharge Any Phone
            <br />
            <span className="text-white">With Crypto</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Pay with Bitcoin, Lightning, or USDC to recharge mobile phones in 150+ countries.
            Instant delivery, competitive rates, no KYC required.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-[#F7931A] transition-colors"
            >
              <div className="mb-4 text-[#F7931A]">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Demo Interface */}
        <div className="max-w-4xl mx-auto bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
          <h2 className="text-2xl font-bold mb-6">Try Crypto Top-Up</h2>
          
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-xl p-6">
              <h3 className="font-semibold mb-4">Select Country</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'Singapore'].map((country) => (
                  <button
                    key={country}
                    className="p-3 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 text-[#F7931A]" />
                      <span>{country}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-6">
              <h3 className="font-semibold mb-4">Payment Methods</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="p-4 bg-gradient-to-r from-[#F7931A] to-[#FFB347] rounded-lg font-semibold flex items-center justify-center space-x-2">
                  <Bitcoin className="h-5 w-5" />
                  <span>Bitcoin</span>
                </button>
                <button className="p-4 bg-gradient-to-r from-[#F7931A] to-[#FFB347] rounded-lg font-semibold flex items-center justify-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>Lightning</span>
                </button>
                <button className="p-4 bg-gradient-to-r from-[#2775CA] to-[#4A90E2] rounded-lg font-semibold flex items-center justify-center space-x-2">
                  <DollarSign className="h-5 w-5" />
                  <span>USDC</span>
                </button>
              </div>
            </div>

            <div className="text-center">
              <button className="px-8 py-4 bg-gradient-to-r from-[#10B981] to-[#34D399] rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center space-x-2 mx-auto">
                <span>Start Recharging</span>
                <ArrowRight className="h-5 w-5" />
              </button>
              <p className="text-gray-400 mt-4 text-sm">
                Full MVP implemented. Check GitHub for complete source code.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-[#F7931A] mb-2">150+</div>
            <div className="text-gray-400">Countries Supported</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-[#2775CA] mb-2">2-5s</div>
            <div className="text-gray-400">Average Delivery Time</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-[#10B981] mb-2">99.5%</div>
            <div className="text-gray-400">Success Rate</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-gray-800 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-2 bg-gradient-to-r from-[#F7931A] to-[#FFB347] rounded-lg">
                  <Zap className="h-6 w-6" />
                </div>
                <span className="text-lg font-bold">CryptoTopUp</span>
              </div>
              <p className="text-gray-400 text-sm">
                Crypto-native mobile recharge platform
              </p>
            </div>
            <div className="flex space-x-4">
              <a 
                href="https://github.com/maxmaxicloud9-pmt/crypto-topup" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                GitHub
              </a>
              <span className="text-gray-600">•</span>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Documentation
              </a>
              <span className="text-gray-600">•</span>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Support
              </a>
            </div>
          </div>
          <div className="mt-8 text-center text-gray-500 text-sm">
            <p>© 2026 Crypto Top-Up Platform. All rights reserved.</p>
            <p className="mt-2">Full-stack MVP ready for production deployment.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}