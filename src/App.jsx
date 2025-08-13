import React, { useState, useEffect } from 'react';
import { 
  Zap, Target, Shield, Play, ArrowRight, Users, Award, BarChart3, 
  Activity, Cpu, Database, Settings, ChevronRight, Gauge, 
  TrendingUp, AlertTriangle, CheckCircle, Clock, MapPin,
  Layers, Pickaxe, Hammer, Wrench, Radio, Satellite, 
  BarChart, LineChart, PieChart, Monitor, Wifi, Battery,
  Lock, Globe, Mountain, Truck, HardHat, Eye, Brain, Timer,
  Menu, X
} from 'lucide-react';

const AdvancedMiningPlatform = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [realTimeData, setRealTimeData] = useState({
    blastsToday: 12,
    activeRigs: 8,
    safety_score: 99.7,
    efficiency: 94.2,
    vibration_level: 2.1,
    fragment_size: 85.4
  });

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        ...prev,
        vibration_level: (Math.random() * 3 + 1).toFixed(1),
        efficiency: (Math.random() * 5 + 92).toFixed(1),
        fragment_size: (Math.random() * 10 + 80).toFixed(1)
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const BlastTechButton = ({ variant = 'primary', children, icon: Icon, onClick, className = '', ...props }) => {
    const baseClasses = "relative overflow-hidden font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center gap-2 px-6 py-3 rounded-lg group cursor-pointer hover:cursor-pointer";
    const variants = {
      primary: "bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white shadow-lg hover:shadow-orange-500/25 hover:shadow-xl",
      secondary: "border-2 border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-white",
      danger: "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800",
      success: "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600",
      tech: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700"
    };

    return (
      <button 
        className={`${baseClasses} ${variants[variant]} ${className}`}
        onClick={onClick}
        {...props}
      >
        {Icon && <Icon size={18} className="group-hover:rotate-12 transition-transform duration-300" />}
        {children}
        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </button>
    );
  };

  const BlastingCard = ({ title, description, icon: Icon, color = 'orange', metrics, status = 'active' }) => {
    const colorSchemes = {
      orange: {
        bg: 'from-orange-500/10 to-red-500/10',
        border: 'border-orange-500/30',
        glow: 'shadow-orange-500/20',
        icon: 'text-orange-400',
        accent: 'bg-orange-500'
      },
      cyan: {
        bg: 'from-cyan-500/10 to-blue-500/10',
        border: 'border-cyan-500/30',
        glow: 'shadow-cyan-500/20',
        icon: 'text-cyan-400',
        accent: 'bg-cyan-500'
      },
      purple: {
        bg: 'from-purple-500/10 to-pink-500/10',
        border: 'border-purple-500/30',
        glow: 'shadow-purple-500/20',
        icon: 'text-purple-400',
        accent: 'bg-purple-500'
      }
    };

    const scheme = colorSchemes[color];

    return (
      <div className={`relative group bg-gradient-to-br ${scheme.bg} border ${scheme.border} rounded-xl p-6 hover:shadow-xl ${scheme.glow} transition-all duration-500 hover:scale-105 overflow-hidden`}>
        {/* Animated corner brackets */}
        <div className="absolute top-3 left-3 w-4 h-4 border-l-2 border-t-2 border-orange-400 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:w-6 group-hover:h-6" />
        <div className="absolute top-3 right-3 w-4 h-4 border-r-2 border-t-2 border-orange-400 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:w-6 group-hover:h-6" />
        <div className="absolute bottom-3 left-3 w-4 h-4 border-l-2 border-b-2 border-orange-400 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:w-6 group-hover:h-6" />
        <div className="absolute bottom-3 right-3 w-4 h-4 border-r-2 border-b-2 border-orange-400 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:w-6 group-hover:h-6" />

        {/* Status indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${scheme.accent} text-white text-xs font-medium`}>
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            {status.toUpperCase()}
          </div>
          <Icon className={`w-8 h-8 ${scheme.icon} group-hover:scale-110 transition-transform duration-300`} />
        </div>

        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-300 text-sm mb-4 leading-relaxed">{description}</p>

        {metrics && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {metrics.map((metric, index) => (
              <div key={index} className="bg-black/20 rounded-lg p-3">
                <div className="text-xs text-gray-400 uppercase tracking-wide">{metric.label}</div>
                <div className="text-lg font-bold text-white">{metric.value}</div>
              </div>
            ))}
          </div>
        )}

        <BlastTechButton variant="primary" className="w-full text-sm cursor-pointer hover:cursor-pointer">
          <Target size={16} />
          Deploy System
        </BlastTechButton>

        {/* Particle effects */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-1 h-1 ${scheme.accent} rounded-full opacity-0 group-hover:opacity-60 transition-all duration-1000`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 200}ms`,
              animation: 'pulse 2s infinite'
            }}
          />
        ))}
      </div>
    );
  };

  const RealTimeMetric = ({ icon: Icon, label, value, unit, trend, status = 'normal' }) => {
    const statusColors = {
      normal: 'border-green-500/50 bg-green-500/10',
      warning: 'border-yellow-500/50 bg-yellow-500/10',
      critical: 'border-red-500/50 bg-red-500/10'
    };

    return (
      <div className={`border rounded-xl p-4 ${statusColors[status]} backdrop-blur-sm hover:scale-105 transition-all duration-300`}>
        <div className="flex items-center justify-between mb-2">
          <Icon className="w-5 h-5 text-cyan-400" />
          {trend && (
            <TrendingUp className={`w-4 h-4 ${trend > 0 ? 'text-green-400' : 'text-red-400'}`} />
          )}
        </div>/
        <div className="text-2xl font-bold text-white mb-1">
          {value}<span className="text-sm font-normal text-gray-400">{unit}</span>
        </div>
        <div className="text-xs text-gray-400 uppercase tracking-wide">{label}</div>
      </div>
    );
  };

  const PremiumNavbar = () => (
    <nav className="fixed top-0 w-full z-50 bg-black/90 backdrop-blur-2xl border-b border-gray-800/50 shadow-2xl">
      <div className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3 flex-shrink-0">
            <div className="relative p-2">
              <Pickaxe className="w-8 h-8 text-orange-500 hover:text-orange-400 transition-colors duration-200" />
            </div>
            <span className="text-xl font-bold text-white hover:text-orange-400 transition-colors duration-200 cursor-pointer">
              GeoBlast Excellence
            </span>
          </div>

          {/* Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {[
              { id: 'home', label: 'Command Center', icon: Monitor },
              { id: 'drilling', label: 'Drilling Systems', icon: Hammer },
              { id: 'blasting', label: 'Blast Control', icon: Target },
              { id: 'safety', label: 'Safety Hub', icon: Shield },
              { id: 'analytics', label: 'Analytics', icon: BarChart }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === item.id
                    ? 'bg-orange-500/10 text-orange-400 shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
                {activeSection === item.id && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-orange-500 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-3 flex-shrink-0">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-300 hover:text-white border border-gray-700 hover:border-gray-600 rounded-lg transition-all duration-200 hover:bg-gray-800/50">
              <Lock size={16} />
              <span className="hidden sm:inline">Login</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-all duration-200 shadow-lg hover:shadow-orange-500/25">
              <Satellite size={16} />
              <span className="hidden sm:inline">Mission Control</span>
            </button>
            
            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex items-center justify-center w-10 h-10 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all duration-200"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-black/95 backdrop-blur-2xl border-b border-gray-800/50 shadow-2xl">
            <div className="px-6 py-4 space-y-2">
              {[
                { id: 'home', label: 'Command Center', icon: Monitor },
                { id: 'drilling', label: 'Drilling Systems', icon: Hammer },
                { id: 'blasting', label: 'Blast Control', icon: Target },
                { id: 'safety', label: 'Safety Hub', icon: Shield },
                { id: 'analytics', label: 'Analytics', icon: BarChart }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                    activeSection === item.id
                      ? 'bg-orange-500/10 text-orange-400'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <item.icon size={18} />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );

  const HeroSection = () => (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(255, 165, 0, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(255, 69, 0, 0.1) 0%, transparent 50%),
            linear-gradient(45deg, transparent 49%, rgba(255, 165, 0, 0.05) 50%, transparent 51%)
          `
        }} />
        
        {/* Dynamic particle system */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-orange-400 rounded-full animate-pulse opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-6 text-center">
        {/* Mission badge */}
        <div className="inline-flex items-center space-x-10 gap-7 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-full px-6 py-4 mb-8 backdrop-blur-sm">
          <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
          <span className="text-orange-400 text-sm font-medium uppercase tracking-wider">Next-Gen Mining Operations</span>
        </div>

        {/* Main heading */}
        <h1 className="text-6xl md:text-8xl font-bold mb-6 leading-tight">
          <span className="bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 bg-clip-text text-transparent drop-shadow-2xl">
            Precision
          </span>
          <br />
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent drop-shadow-2xl">
            Drilling & Blasting
          </span>
        </h1>

        <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
          Revolutionary AI-powered drilling systems with autonomous blast optimization, real-time geological analysis, 
          and quantum-precision fragmentation control for maximum operational efficiency.
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
          <BlastTechButton variant="primary" className="text-lg px-8 py-4">
            <Zap size={20} />
            Initialize Systems
          </BlastTechButton>
          <BlastTechButton variant="secondary" className="text-lg px-8 py-4">
            <Play size={20} />
            Watch Demo
          </BlastTechButton>
        </div>

        {/* Real-time metrics */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-6 max-4xl mx-auto">
          <RealTimeMetric
            icon={Target}
            label="Active Blasts"
            value={realTimeData.blastsToday}
            unit=""
            trend={1}
          />
          <RealTimeMetric
            icon={Hammer}
            label="Drilling Rigs"
            value={realTimeData.activeRigs}
            unit=" units"
            status="normal"
          />
          <RealTimeMetric
            icon={Shield}
            label="Safety Score"
            value={realTimeData.safety_score}
            unit="%"
            status="normal"
          />
          <RealTimeMetric
            icon={Gauge}
            label="Efficiency"
            value={realTimeData.efficiency}
            unit="%"
            trend={1}
          />
          <RealTimeMetric
            icon={Activity}
            label="Vibration"
            value={realTimeData.vibration_level}
            unit=" mm/s"
            status={realTimeData.vibration_level > 2.5 ? 'warning' : 'normal'}
          />
          <RealTimeMetric
            icon={Layers}
            label="Fragment Size"
            value={realTimeData.fragment_size}
            unit=" cm"
            trend={-1}
          />
          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 max-2xl mx-auto"></div>
        </div>
      </div>
    </div>
  );

  const DrillingSystemsSection = () => (
    <div className="py-20 relative mt-20">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-full px-6 py-2 mb-6 backdrop-blur-sm">
            <Hammer className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-400 text-sm font-medium uppercase tracking-wider">Advanced Drilling Technology</span>
          </div>
          <h2 className="text-5xl font-bold text-white mb-6">
            Autonomous Drilling Systems
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            AI-driven precision drilling with real-time geological analysis, automated bit selection, 
            and predictive maintenance for optimal penetration rates.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
          {/* Content */}
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <BlastingCard
                title="Rotary Drilling"
                description="High-torque rotary systems with adaptive speed control and real-time bit monitoring."
                icon={Settings}
                color="cyan"
                metrics={[
                  { label: "Penetration Rate", value: "15.2 m/hr" },
                  { label: "Efficiency", value: "96.8%" }
                ]}
                status="active"
              />
              <BlastingCard
                title="DTH Systems"
                description="Down-the-hole drilling with pneumatic efficiency and precision depth control."
                icon={Wrench}
                color="purple"
                metrics={[
                  { label: "Air Pressure", value: "25 bar" },
                  { label: "Bit Life", value: "285 hrs" }
                ]}
                status="active"
              />
            </div>
            
            <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl p-6">
              <h3 className="text-2xl font-bold text-white mb-4">Intelligent Drilling Features</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { label: "Geological Recognition", icon: Eye, status: "ACTIVE" },
                  { label: "Auto Bit Selection", icon: Brain, status: "LEARNING" },
                  { label: "Predictive Maintenance", icon: Timer, status: "MONITORING" },
                  { label: "Energy Optimization", icon: Battery, status: "OPTIMIZED" }
                ].map((feature, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <feature.icon className="w-5 h-5 text-cyan-400" />
                      <span className="text-white font-medium">{feature.label}</span>
                    </div>
                    <span className="text-xs px-2 py-1 bg-green-500 text-white rounded-full">
                      {feature.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Visualization */}
          <div className="relative h-96 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/20 p-8 overflow-hidden">
            {/* Central drilling rig */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="relative">
                <div className="w-32 h-32 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center animate-pulse">
                  <Hammer className="w-16 h-16 text-white" />
                </div>
                
                {/* Rotating elements */}
                <div className="absolute inset-0 animate-spin" style={{ animationDuration: '8s' }}>
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-3 h-3 bg-cyan-400 rounded-full"
                      style={{
                        top: '50%',
                        left: '50%',
                        transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateY(-60px)`
                      }}
                    />
                  ))}
                </div>

                {/* Data streams */}
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-px h-16 bg-gradient-to-t from-cyan-400 to-transparent opacity-60 animate-pulse"
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: `translate(-50%, -50%) rotate(${i * 90}deg) translateY(-80px)`,
                      animationDelay: `${i * 0.5}s`
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Status indicators */}
            {[
              { label: "DRILLING ACTIVE", color: "bg-green-500", position: "top-4 left-4" },
              { label: "SENSORS ONLINE", color: "bg-cyan-500", position: "top-4 right-4" },
              { label: "AI MONITORING", color: "bg-purple-500", position: "bottom-4 left-4" },
              { label: "DEPTH: 45.2M", color: "bg-orange-500", position: "bottom-4 right-4" }
            ].map((status, index) => (
              <div key={index} className={`absolute ${status.position} ${status.color} text-white text-xs px-3 py-1 rounded-full animate-pulse`}>
                {status.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const BlastControlSection = () => (
    <div className="py-20 bg-gradient-to-b from-black to-gray-900 mt-20">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-full px-6 py-2 mb-6 backdrop-blur-sm">
            <Target className="w-4 h-4 text-orange-400" />
            <span className="text-orange-400 text-sm font-medium uppercase tracking-wider">Explosive Engineering</span>
          </div>
          <h2 className="text-5xl font-bold text-white mb-6">
            Precision Blast Control
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Advanced detonation sequencing with real-time vibration monitoring, fragment size optimization, 
            and environmental impact minimization through quantum-precise timing systems.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <BlastingCard
            title="Electronic Detonators"
            description="Millisecond precision timing with wireless programming and real-time status feedback for optimal fragmentation."
            icon={Zap}
            color="orange"
            metrics={[
              { label: "Timing Accuracy", value: "±0.1ms" },
              { label: "Reliability", value: "99.98%" }
            ]}
            status="armed"
          />
          <BlastingCard
            title="Vibration Control"
            description="Advanced seismograph network with predictive modeling to minimize ground vibration and structural impact."
            icon={Activity}
            color="cyan"
            metrics={[
              { label: "Peak PPV", value: "2.3 mm/s" },
              { label: "Frequency", value: "15-25 Hz" }
            ]}
            status="monitoring"
          />
          <BlastingCard
            title="Fragment Analysis"
            description="AI-powered image analysis for real-time fragment size distribution and crushing optimization."
            icon={Eye}
            color="purple"
            metrics={[
              { label: "Mean Size", value: "85 cm" },
              { label: "Uniformity", value: "92.1%" }
            ]}
            status="analyzing"
          />
        </div>

        {/* Blast sequence visualization */}
        <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-12">
          <h3 className="text-5xl font-extrabold text-white mb-16 text-center tracking-wider">Real-Time Blast Sequence</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 p-12 min-h-[600px]">
            {/* Pre-blast */}
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mx-auto flex items-center justify-center">
                  <Settings className="w-16 h-16 text-white" />
                </div>
                <div className="absolute -bottom-3 -right-3 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
              </div>
              <h4 className="text-2xl font-bold text-white mb-4">Pre-Blast Setup</h4>
              <p className="text-gray-400 text-base mb-6 leading-relaxed">Pattern analysis, charge calculation, and detonator programming complete.</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-gray-400 mb-2">Holes</div>
                  <div className="text-white font-bold text-xl">47</div>
                </div>
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-gray-400 mb-2">Explosive</div>
                  <div className="text-white font-bold text-xl">2.4t</div>
                </div>
              </div>
            </div>

            {/* During blast */}
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-32 h-32 bg-gradient-to-br from-orange-500 to-red-500 rounded-full mx-auto flex items-center justify-center animate-pulse">
                  <Zap className="w-16 h-16 text-white" />
                </div>
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center animate-ping">
                  <div className="w-3 h-3 bg-white rounded-full" />
                </div>
              </div>
              <h4 className="text-2xl font-bold text-white mb-4">Active Detonation</h4>
              <p className="text-gray-400 text-base mb-6 leading-relaxed">Sequential firing in progress with real-time monitoring of all parameters.</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-gray-400 mb-2">PPV</div>
                  <div className="text-orange-400 font-bold text-xl">{realTimeData.vibration_level}</div>
                </div>
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-gray-400 mb-2">Progress</div>
                  <div className="text-white font-bold text-xl">87%</div>
                </div>
              </div>
            </div>

            {/* Post-blast */}
            <div className="text-center">
              <div className="relative mb-8">
                <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mx-auto flex items-center justify-center">
                  <BarChart3 className="w-16 h-16 text-white" />
                </div>
                <div className="absolute -bottom-3 -left-3 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center animate-bounce">
                  <Eye className="w-4 h-4 text-white" />
                </div>
              </div>
              <h4 className="text-2xl font-bold text-white mb-4">Post-Blast Analysis</h4>
              <p className="text-gray-400 text-base mb-6 leading-relaxed">AI-powered fragment analysis and performance evaluation in progress.</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-gray-400 mb-2">Fragment</div>
                  <div className="text-purple-400 font-bold text-xl">{realTimeData.fragment_size}cm</div>
                </div>
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-gray-400 mb-2">Efficiency</div>
                  <div className="text-white font-bold text-xl">{realTimeData.efficiency}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const SafetySection = () => (
    <div className="py-20 relative mt-20">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-full px-6 py-2 mb-6 backdrop-blur-sm">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-green-400 text-sm font-medium uppercase tracking-wider">Advanced Safety Systems</span>
          </div>
          <h2 className="text-5xl font-bold text-white mb-6">
            Zero-Harm Operations
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Comprehensive safety ecosystem with predictive risk assessment, real-time personnel tracking, 
            and autonomous emergency response protocols ensuring zero incidents.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
          {/* Safety features */}
          <div className="space-y-6">
            <div className="grid gap-6">
              <BlastingCard
                title="Personnel Tracking"
                description="Real-time location monitoring with proximity alerts and automated evacuation protocols."
                icon={MapPin}
                color="cyan"
                metrics={[
                  { label: "Active Personnel", value: "23" },
                  { label: "Safety Zone", value: "500m" }
                ]}
                status="monitoring"
              />
              <BlastingCard
                title="Gas Detection"
                description="Multi-sensor array for toxic gas detection with AI-powered atmospheric analysis."
                icon={Activity}
                color="orange"
                metrics={[
                  { label: "CO Level", value: "12 ppm" },
                  { label: "O2 Level", value: "20.1%" }
                ]}
                status="safe"
              />
              <BlastingCard
                title="Emergency Response"
                description="Autonomous emergency systems with instant communication and medical response coordination."
                icon={AlertTriangle}
                color="purple"
                metrics={[
                  { label: "Response Time", value: "< 2 min" },
                  { label: "Coverage", value: "100%" }
                ]}
                status="standby"
              />
            </div>
          </div>

          {/* Safety dashboard */}
          <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-8">
            <h3 className="text-2xl font-bold text-white mb-6 text-center">Live Safety Dashboard</h3>
            
            {/* Safety score */}
            <div className="text-center mb-8">
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgba(34, 197, 94, 0.2)"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgb(34, 197, 94)"
                    strokeWidth="3"
                    strokeDasharray={`${realTimeData.safety_score}, 100`}
                    className="animate-pulse"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400">{realTimeData.safety_score}%</div>
                    <div className="text-xs text-gray-400">SAFETY SCORE</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Safety metrics grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-black/20 rounded-lg p-4 text-center">
                <HardHat className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">0</div>
                <div className="text-xs text-gray-400">INCIDENTS</div>
              </div>
              <div className="bg-black/20 rounded-lg p-4 text-center">
                <Users className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">23</div>
                <div className="text-xs text-gray-400">PERSONNEL</div>
              </div>
              <div className="bg-black/20 rounded-lg p-4 text-center">
                <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">847</div>
                <div className="text-xs text-gray-400">SAFE DAYS</div>
              </div>
              <div className="bg-black/20 rounded-lg p-4 text-center">
                <Clock className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">24/7</div>
                <div className="text-xs text-gray-400">MONITORING</div>
              </div>
            </div>

            {/* Alert status */}
            <div className="space-y-2">
              {[
                { system: "Evacuation System", status: "READY", color: "text-green-400" },
                { system: "Gas Detectors", status: "NORMAL", color: "text-green-400" },
                { system: "Communication", status: "ONLINE", color: "text-green-400" },
                { system: "Medical Response", status: "STANDBY", color: "text-yellow-400" }
              ].map((alert, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-black/20 rounded">
                  <span className="text-gray-300 text-sm">{alert.system}</span>
                  <span className={`text-xs font-bold ${alert.color}`}>{alert.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const AnalyticsSection = () => (
    <div className="py-20 bg-gradient-to-b from-gray-900 to-black mt-20">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-full px-6 py-2 mb-6 backdrop-blur-sm">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            <span className="text-purple-400 text-sm font-medium uppercase tracking-wider">Advanced Analytics</span>
          </div>
          <h2 className="text-5xl font-bold text-white mb-6">
            Intelligent Operations Analytics
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            AI-powered predictive analytics with machine learning optimization, 
            geological modeling, and performance forecasting for maximum operational efficiency.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <BlastingCard
            title="Predictive Maintenance"
            description="ML algorithms predict equipment failures before they occur, optimizing maintenance schedules."
            icon={Wrench}
            color="cyan"
            metrics={[
              { label: "Uptime", value: "98.7%" },
              { label: "Cost Savings", value: "$2.4M" }
            ]}
            status="learning"
          />
          <BlastingCard
            title="Geological Analysis"
            description="3D geological modeling with real-time rock characterization and blast pattern optimization."
            icon={Mountain}
            color="orange"
            metrics={[
              { label: "Rock Hardness", value: "145 MPa" },
              { label: "Accuracy", value: "94.2%" }
            ]}
            status="analyzing"
          />
          <BlastingCard
            title="Performance Optimization"
            description="Continuous optimization of drilling and blasting parameters using quantum computing algorithms."
            icon={TrendingUp}
            color="purple"
            metrics={[
              { label: "Efficiency Gain", value: "+23%" },
              { label: "Cost Reduction", value: "18%" }
            ]}
            status="optimizing"
          />
        </div>

        {/* Advanced analytics dashboard */}
        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-8">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Real-Time Analytics Dashboard</h3>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Performance charts */}
            <div className="space-y-6">
              <div className="bg-black/20 rounded-lg p-6">
                <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <LineChart className="w-5 h-5 text-purple-400" />
                  Drilling Performance Trends
                </h4>
                <div className="h-32 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-lg flex items-end justify-around p-4">
                  {[85, 92, 88, 95, 89, 97, 94].map((height, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-t from-purple-500 to-cyan-500 w-6 rounded-t-lg transition-all duration-1000"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
              </div>

              <div className="bg-black/20 rounded-lg p-6">
                <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-orange-400" />
                  Blast Efficiency Distribution
                </h4>
                <div className="relative w-32 h-32 mx-auto">
                  <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="rgba(249, 115, 22, 0.2)"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="rgb(249, 115, 22)"
                      strokeWidth="3"
                      strokeDasharray="85, 100"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-400">85%</div>
                      <div className="text-xs text-gray-400">OPTIMAL</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI insights */}
            <div className="space-y-6">
              <div className="bg-black/20 rounded-lg p-6">
                <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-cyan-400" />
                  AI Recommendations
                </h4>
                <div className="space-y-3">
                  {[
                    { text: "Increase drilling speed by 12% for optimal rock penetration", priority: "HIGH", color: "text-red-400" },
                    { text: "Adjust blast timing sequence in sector C for better fragmentation", priority: "MEDIUM", color: "text-yellow-400" },
                    { text: "Schedule preventive maintenance for Rig #3 in 48 hours", priority: "LOW", color: "text-green-400" }
                  ].map((rec, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-black/30 rounded-lg">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-gray-300 text-sm">{rec.text}</p>
                        <span className={`text-xs font-bold ${rec.color}`}>{rec.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-black/20 rounded-lg p-6">
                <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Database className="w-5 h-5 text-purple-400" />
                  System Status
                </h4>
                <div className="space-y-3">
                  {[
                    { system: "Quantum Processing Unit", status: "OPTIMAL", load: 67 },
                    { system: "Neural Network Engine", status: "LEARNING", load: 89 },
                    { system: "Geological AI Model", status: "ACTIVE", load: 74 },
                    { system: "Predictive Analytics", status: "RUNNING", load: 82 }
                  ].map((sys, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm">{sys.system}</span>
                        <span className="text-xs text-purple-400 font-bold">{sys.status}</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-1">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-cyan-500 h-1 rounded-full transition-all duration-1000"
                          style={{ width: `${sys.load}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quantum computing integration */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-4 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-purple-500/30 rounded-xl px-8 py-6 backdrop-blur-sm">
            <Cpu className="w-8 h-8 text-purple-400 animate-pulse" />
            <div className="text-left">
              <h4 className="text-xl font-bold text-white">Quantum-Enhanced Processing</h4>
              <p className="text-gray-300 text-sm">Advanced quantum algorithms processing geological data in real-time</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-purple-400">847</div>
              <div className="text-xs text-gray-400">QUBITS ACTIVE</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      <PremiumNavbar />
      
      {activeSection === 'home' && <HeroSection />}
      {activeSection === 'drilling' && <DrillingSystemsSection />}
      {activeSection === 'blasting' && <BlastControlSection />}
      {activeSection === 'safety' && <SafetySection />}
      {activeSection === 'analytics' && <AnalyticsSection />}
      
      {/* Default view shows all sections */}
      {activeSection === 'home' && (
        <>
          <DrillingSystemsSection />
          <BlastControlSection />
          <SafetySection />
          <AnalyticsSection />
        </>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-black via-gray-900 to-black border-t border-orange-500/20 py-16">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <Pickaxe className="w-8 h-8 text-orange-500" />
                <span className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                  GeoBlast Excellence
                </span>
              </div>
              <p className="text-gray-400 mb-6">
                Revolutionizing mining operations through advanced AI, quantum computing, 
                and precision engineering for the future of sustainable extraction.
              </p>
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center hover:bg-orange-500/30 transition-colors cursor-pointer">
                  <Globe className="w-5 h-5 text-orange-400" />
                </div>
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center hover:bg-cyan-500/30 transition-colors cursor-pointer">
                  <Radio className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center hover:bg-purple-500/30 transition-colors cursor-pointer">
                  <Satellite className="w-5 h-5 text-purple-400" />
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-6">Technologies</h4>
              <ul className="space-y-3 text-gray-400">
                <li className="hover:text-orange-400 transition-colors cursor-pointer">AI-Powered Drilling</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Precision Blasting</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Quantum Analytics</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Safety Systems</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Predictive Maintenance</li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-6">Solutions</h4>
              <ul className="space-y-3 text-gray-400">
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Surface Mining</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Underground Operations</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Quarry Management</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Construction Blasting</li>
                <li className="hover:text-orange-400 transition-colors cursor-pointer">Demolition Services</li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white mb-6">Mission Control</h4>
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300 text-sm">Global Operations</span>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  </div>
                  <div className="text-2xl font-bold text-white">24/7</div>
                </div>
                <BlastTechButton variant="primary" className="w-full">
                  <Satellite className="w-4 h-4" />
                  Connect Now
                </BlastTechButton>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">
              © 2025 GeoBlast Excellence. Advanced Mining Technologies. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdvancedMiningPlatform;