import React, { useState } from 'react';

const AdvancedMiningRegistration = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    emailAddress: '',
    companyName: '',
    contactNumber: '',
    siteLocation: '',
    serviceInterest: '',
    projectSize: '',
    projectDescription: '',
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State for mobile menu

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleNext = (e) => {
    e.preventDefault();
    // Basic validation before moving to the next step
    if (step === 1) {
      if (!formData.fullName || !formData.emailAddress) {
        alert('Please fill in all personal information fields.');
        return;
      }
    } else if (step === 2) {
      if (!formData.companyName || !formData.contactNumber || !formData.siteLocation) {
        alert('Please fill in all company details fields.');
        return;
      }
    }
    setStep((prevStep) => prevStep + 1);
  };

  const handlePrevious = () => {
    setStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form Data Submitted:', formData);
    alert('Registration Complete! Check console for submitted data.');
    setFormData({
      fullName: '',
      emailAddress: '',
      companyName: '',
      contactNumber: '',
      siteLocation: '',
      serviceInterest: '',
      projectSize: '',
      projectDescription: '',
    });
    setStep(1);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const neonColors = {
    yellow: 'rgb(255, 255, 0)',   // Neon yellow
    blue: 'rgb(0, 255, 255)',     // Cyan/Electric Blue
    purple: 'rgb(255, 0, 255)',   // Magenta/Cyber Purple
    green: 'rgb(0, 255, 0)',      // Radiant Green
    grayNeon: 'rgba(200, 200, 200, 0.7)', // Lighter grey for subtle glow
    darkBlue: 'rgb(0, 100, 200)', // Darker blue for background accents
  };

  // Custom CSS for advanced neon glows and animations
  const customStyles = `
    @keyframes neonGlowYellow {
      0%, 100% { box-shadow: 0 0 5px ${neonColors.yellow}, 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow}; }
      50% { box-shadow: 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow}, 0 0 30px ${neonColors.yellow}, 0 0 40px ${neonColors.yellow}; }
    }
    @keyframes neonGlowBlue {
      0%, 100% { box-shadow: 0 0 5px ${neonColors.blue}, 0 0 10px ${neonColors.blue}, 0 0 20px ${neonColors.blue}; }
      50% { box-shadow: 0 0 10px ${neonColors.blue}, 0 0 20px ${neonColors.blue}, 0 0 30px ${neonColors.blue}, 0 0 40px ${neonColors.blue}; }
    }
    @keyframes neonGlowGreen {
      0%, 100% { box-shadow: 0 0 5px ${neonColors.green}, 0 0 10px ${neonColors.green}, 0 0 20px ${neonColors.green}; }
      50% { box-shadow: 0 0 10px ${neonColors.green}, 0 0 20px ${neonColors.green}, 0 0 30px ${neonColors.green}, 0 0 40px ${neonColors.green}; }
    }

    .neon-text-yellow {
      text-shadow: 0 0 5px ${neonColors.yellow}, 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow};
    }
    .neon-text-blue {
      text-shadow: 0 0 5px ${neonColors.blue}, 0 0 10px ${neonColors.blue}, 0 0 20px ${neonColors.blue};
    }
    .neon-text-purple {
      text-shadow: 0 0 5px ${neonColors.purple}, 0 0 10px ${neonColors.purple}, 0 0 20px ${neonColors.purple};
    }
    .neon-text-green {
      text-shadow: 0 0 5px ${neonColors.green}, 0 0 10px ${neonColors.green}, 0 0 20px ${neonColors.green};
    }

    .card-neon-effect::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 0.5rem; /* Matches rounded-lg */
      padding: 2px; /* Border thickness */
      background: linear-gradient(45deg, ${neonColors.blue}, ${neonColors.purple});
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      opacity: 0;
      transition: opacity 0.3s ease-in-out, transform 0.3s ease-in-out;
      pointer-events: none;
      z-index: 10;
    }

    .card-neon-effect:hover::before {
        opacity: 1;
        transform: scale(1.02); /* Slightly larger border on hover */
        animation: pulseBorder 1.5s infinite alternate;
    }

    @keyframes pulseBorder {
      0% { filter: brightness(1); }
      100% { filter: brightness(1.5); }
    }

    .input-neon-focus:focus {
      outline: none;
      box-shadow: 0 0 0 2px rgba(0, 0, 0, 0), 0 0 0 4px ${neonColors.yellow}, 0 0 15px ${neonColors.yellow} !important;
      border-color: transparent !important;
    }

    /* Primary Button Hover Effects */
    .primary-button {
      cursor: pointer; /* Hand type cursor */
      position: relative;
      overflow: hidden; /* Hide the initial arrow */
    }

    .primary-button .button-text {
      position: relative;
      z-index: 1;
      transition: transform 0.3s ease-out;
    }

    .primary-button .button-icon-right {
      position: absolute;
      right: 15px; /* Initial position */
      opacity: 0;
      transform: translateX(20px); /* Start off-screen */
      transition: all 0.3s ease-out;
      font-size: 1.25em; /* Match text size */
    }

    .primary-button:hover .button-text {
      transform: translateX(-15px); /* Move text to make space */
    }

    .primary-button:hover .button-icon-right {
      opacity: 1;
      transform: translateX(0); /* Slide into view */
    }

    /* Secondary Button Hover Effects */
    .secondary-button {
      cursor: pointer; /* Hand type cursor */
      position: relative;
      overflow: hidden;
    }

    .secondary-button .button-text {
      position: relative;
      z-index: 1;
      transition: transform 0.3s ease-out;
    }

    .secondary-button .button-icon-left {
      position: absolute;
      left: 15px; /* Initial position */
      opacity: 0;
      transform: translateX(-20px); /* Start off-screen */
      transition: all 0.3s ease-out;
      font-size: 1.25em; /* Match text size */
    }

    .secondary-button:hover .button-text {
      transform: translateX(15px); /* Move text to make space */
    }

    .secondary-button:hover .button-icon-left {
      opacity: 1;
      transform: translateX(0); /* Slide into view */
    }


    .button-neon-glow:hover {
        animation: neonGlowYellow 1.5s infinite alternate;
    }

    .radio-neon:checked {
        border-color: ${neonColors.yellow} !important;
        background-color: ${neonColors.yellow} !important;
        box-shadow: 0 0 5px ${neonColors.yellow}, 0 0 10px ${neonColors.yellow} !important;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fadeIn 0.5s ease-out forwards;
    }

    .nav-item-glow:hover {
        text-shadow: 0 0 8px ${neonColors.blue}, 0 0 15px ${neonColors.blue};
        color: ${neonColors.blue};
        cursor: pointer; /* Hand type cursor */
    }

    .nav-button-glow:hover {
        box-shadow: 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow};
        background-color: ${neonColors.yellow};
        color: black;
        cursor: pointer; /* Hand type cursor */
    }
  `;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-black text-white flex flex-col items-center p-0 relative overflow-hidden">
      {/* Inject custom styles */}
      <style>{customStyles}</style>

      {/* Font Awesome */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" integrity="sha512-Fo3rlalTjsF0+7x95bV4P1Wn+e6Z4M5Z5W5Q5R5R7N7N9X9Y7X5Z5V7W5X5L5U5I5O5P5Q5R5S5T5U5V5W5X5Y5Z5AA==" crossOrigin="anonymous" referrerPolicy="no-referrer" />

      {/* Subtle background grid/circuitry pattern */}
      <div className="absolute inset-0 z-0 opacity-10" style={{
        backgroundImage: 'linear-gradient(to right, #080808 1px, transparent 1px), linear-gradient(to bottom, #080808 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        maskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
      }}></div>

      {/* Navbar - now full width */}
      <nav className="w-full bg-black bg-opacity-90 backdrop-blur-sm border-b-2 border-gray-900 shadow-xl z-20 py-4 px-8 flex justify-between items-center relative">
        {/* Brand Name */}
        <div className="text-3xl font-bold text-white neon-text-blue">
          GeoBlast <span className="neon-text-yellow">Excellence</span>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex space-x-8 items-center">
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">Home</a>
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">Services</a>
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">About Us</a>
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">Contact</a>
          <button
            onClick={() => setStep(1)} // Link to registration form
            className="py-2 px-6 bg-yellow-600 text-black font-semibold rounded-lg hover:bg-yellow-700 transition duration-300 nav-button-glow"
          >
            Register
          </button>
        </div>

        {/* Mobile Menu Button (Hamburger) */}
        <div className="md:hidden">
          <button onClick={toggleMobileMenu} className="text-white text-2xl focus:outline-none">
            <i className={isMobileMenuOpen ? "fas fa-times" : "fas fa-bars"}></i>
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="absolute top-full left-0 w-full bg-black bg-opacity-95 backdrop-blur-lg border-t-2 border-gray-900 md:hidden flex flex-col items-center py-4 space-y-4 animate-fade-in">
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">Home</a>
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">Services</a>
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">About Us</a>
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">Contact</a>
            <button
              onClick={() => { setStep(1); setIsMobileMenuOpen(false); }}
              className="py-2 px-6 bg-yellow-600 text-black font-semibold rounded-lg hover:bg-yellow-700 transition duration-300 nav-button-glow"
            >
              Register
            </button>
          </div>
        )}
      </nav>

      {/* Main Content Area (Form + Mining Solutions) - Centered with fixed max-width */}
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 rounded-xl overflow-hidden shadow-2xl bg-gray-950 border-2 border-gray-900 relative z-10 animate-fade-in mt-8"> {/* Added mt-8 for spacing below navbar */}
        {/* Left Section - Advanced Mining Solutions */}
        <div
          className="relative bg-cover bg-center p-8 flex flex-col justify-end border-r-2 border-gray-900
                     after:content-[''] after:absolute after:inset-0 after:bg-gradient-to-t from-black via-transparent to-transparent after:opacity-95 after:z-0"
          style={{ backgroundImage: "url('http://googleusercontent.com/file_content/0')" }}
        >
          {/* Neon overlay for the left section */}
          <div className="absolute inset-0 z-0" style={{
            background: 'linear-gradient(45deg, rgba(0, 255, 255, 0.08), rgba(255, 0, 255, 0.08))', // Reduced opacity
            mixBlendMode: 'screen',
            filter: 'blur(25px)', // Slightly more blur for deeper glow
          }}></div>

          <div className="relative z-10 text-white font-sans">
            <h1 className="text-5xl font-bold mb-4 neon-text-blue">
              Advanced Mining <span className="neon-text-yellow">Solutions</span>
            </h1>
            <p className="text-gray-400 text-lg mb-8 tracking-wide"> {/* Made text a bit lighter for readability */}
              Experience the future of mining with our <span className="text-yellow-400 font-semibold">AI-powered suite</span> of tools designed for precision, safety, and maximum operational efficiency.
            </p>
            <div className="grid grid-cols-3 gap-6">
              {/* Card 1: Efficiency */}
              <div className="relative bg-black bg-opacity-70 backdrop-blur-sm p-4 rounded-lg flex flex-col items-center text-center
                            border border-gray-900 hover:border-blue-500 transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group card-neon-effect"
                   style={{ boxShadow: `0 0 10px rgba(0, 255, 255, 0.3)` }}> {/* Initial subtle glow, slightly less opaque */}
                <i className="fas fa-bolt text-blue-400 text-4xl mb-2 group-hover:text-blue-200 transition-colors duration-300 neon-text-blue"></i>
                <h3 className="font-semibold text-lg mb-1 group-hover:text-cyan-300 transition-colors duration-300 neon-text-blue">Efficiency</h3>
                <p className="text-gray-500 text-sm group-hover:text-gray-300 transition-colors duration-300">40% boost in operational performance</p> {/* Darker text for more contrast */}
              </div>
              {/* Card 2: Precision */}
              <div className="relative bg-black bg-opacity-70 backdrop-blur-sm p-4 rounded-lg flex flex-col items-center text-center
                            border border-gray-900 hover:border-purple-500 transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group card-neon-effect"
                   style={{ boxShadow: `0 0 10px rgba(255, 0, 255, 0.3)` }}> {/* Initial subtle glow */}
                <i className="fas fa-bullseye text-purple-400 text-4xl mb-2 group-hover:text-purple-200 transition-colors duration-300 neon-text-purple"></i>
                <h3 className="font-semibold text-lg mb-1 group-hover:text-fuchsia-300 transition-colors duration-300 neon-text-purple">Precision</h3>
                <p className="text-gray-500 text-sm group-hover:text-gray-300 transition-colors duration-300">99.8% accuracy in all operations</p>
              </div>
              {/* Card 3: Safety */}
              <div className="relative bg-black bg-opacity-70 backdrop-blur-sm p-4 rounded-lg flex flex-col items-center text-center
                            border border-gray-900 hover:border-green-500 transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group card-neon-effect"
                   style={{ boxShadow: `0 0 10px rgba(0, 255, 0, 0.3)` }}> {/* Initial subtle glow */}
                <i className="fas fa-shield-alt text-green-400 text-4xl mb-2 group-hover:text-green-200 transition-colors duration-300 neon-text-green"></i>
                <h3 className="font-semibold text-lg mb-1 group-hover:text-lime-300 transition-colors duration-300 neon-text-green">Safety</h3>
                <p className="text-gray-500 text-sm group-hover:text-gray-300 transition-colors duration-300">24/7 autonomous monitoring</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Registration Form */}
        <div className="p-8 bg-black relative overflow-hidden"> {/* Made background black */}
          {/* Background grid for form section */}
          <div className="absolute inset-0 z-0 opacity-8" style={{ // Increased opacity for darker grid
            backgroundImage: 'linear-gradient(to right, #1a1a1a 1px, transparent 1px), linear-gradient(to bottom, #1a1a1a 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          }}></div>

          <div className="relative z-10 font-sans">
            <h2 className="text-3xl font-bold mb-2 text-white neon-text-purple">Professional Registration</h2>
            <p className="text-gray-500 mb-8 text-sm tracking-wide">Advanced Mining Solutions Partnership</p> {/* Darker text for this */}

            {/* Step Indicator */}
            <div className="flex justify-between items-center mb-8 relative border-b border-gray-900 pb-4"> {/* Darker border */}
              {/* Horizontal line for progress */}
              <div className="absolute bottom-0 left-0 h-1 bg-gray-900 w-full rounded-full"></div> {/* Darker background line */}
              <div
                className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500 ease-in-out`}
                style={{ width: `${((step - 1) / 2) * 100}%` }}
              ></div>

              {/* Step 1 */}
              <div className="flex flex-col items-center relative z-20 flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold transition-all duration-300 border-2 ${
                    step >= 1 ? 'bg-blue-700 border-blue-500 animate-[pulseBorder_1.5s_infinite_alternate]' : 'bg-gray-800 border-gray-900' // Darker non-active
                  } ${step > 1 ? 'shadow-blue-500/50' : ''}`}
                  style={{ boxShadow: step >= 1 ? `0 0 15px ${neonColors.blue}` : 'none' }}
                >
                  {step > 1 ? <i className="fas fa-check text-xl neon-text-yellow"></i> : <span className="text-xl">1</span>}
                </div>
                <span className={`text-xs sm:text-sm mt-3 font-medium hidden sm:block ${step >= 1 ? 'text-blue-300 neon-text-blue' : 'text-gray-600'} transition-colors duration-300`}>Personal Info</span> {/* Darker non-active text */}
              </div>

              {/* Separator line */}
              <div className="flex-1 h-0.5 bg-gray-900 relative"></div> {/* Darker separator */}

              {/* Step 2 */}
              <div className="flex flex-col items-center relative z-20 flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold transition-all duration-300 border-2 ${
                    step >= 2 ? 'bg-purple-700 border-purple-500 animate-[pulseBorder_1.5s_infinite_alternate_0.2s]' : 'bg-gray-800 border-gray-900'
                  } ${step > 2 ? 'shadow-purple-500/50' : ''}`}
                  style={{ boxShadow: step >= 2 ? `0 0 15px ${neonColors.purple}` : 'none' }}
                >
                  {step > 2 ? <i className="fas fa-check text-xl neon-text-yellow"></i> : <span className="text-xl">2</span>}
                </div>
                <span className={`text-xs sm:text-sm mt-3 font-medium hidden sm:block ${step >= 2 ? 'text-purple-300 neon-text-purple' : 'text-gray-600'} transition-colors duration-300`}>Company Details</span>
              </div>

              {/* Separator line */}
              <div className="flex-1 h-0.5 bg-gray-900 relative"></div> {/* Darker separator */}

              {/* Step 3 */}
              <div className="flex flex-col items-center relative z-20 flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold transition-all duration-300 border-2 ${
                    step >= 3 ? 'bg-green-700 border-green-500 animate-[pulseBorder_1.5s_infinite_alternate_0.4s]' : 'bg-gray-800 border-gray-900'
                  }`}
                  style={{ boxShadow: step >= 3 ? `0 0 15px ${neonColors.green}` : 'none' }}
                >
                  <span className="text-xl">3</span>
                </div>
                <span className={`text-xs sm:text-sm mt-3 font-medium hidden sm:block ${step >= 3 ? 'text-green-300 neon-text-green' : 'text-gray-600'} transition-colors duration-300`}>Project Details</span>
              </div>
            </div>

            {/* Form Content with slight opacity transition */}
            <div className="animate-fade-in">
              {renderStepContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  function renderStepContent() {
    // Shared input and button classes for consistency
    const inputClasses = "w-full p-4 rounded-lg bg-gray-900 text-white border border-gray-800 focus:outline-none focus:ring-4 focus:ring-opacity-50 input-neon-focus transition duration-300 text-lg placeholder-gray-600";
    // Changed primary button text to black for better contrast against yellow glow
    const primaryButtonClasses = "w-full py-4 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 hover:scale-105 transition duration-300 flex items-center justify-center shadow-lg button-neon-glow text-lg";
    // Changed secondary button text to gray-200 for better contrast on very dark bg
    const secondaryButtonClasses = "w-1/2 py-4 px-6 bg-gray-900 text-gray-200 font-semibold rounded-lg hover:bg-gray-800 hover:scale-105 transition duration-300 flex items-center justify-center shadow-lg shadow-gray-900/40 text-lg";

    // Primary Button with sliding arrow effect
    const PrimaryButton = ({ children, onClick, type }) => (
      <button
        type={type}
        onClick={onClick}
        className="primary-button w-full py-4 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 hover:scale-105 transition duration-300 flex items-center justify-center shadow-lg button-neon-glow text-lg relative"
      >
        <span className="button-text">{children}</span>
        <i className="fas fa-arrow-right button-icon-right text-black"></i> {/* Arrow text color changed to black */}
      </button>
    );

    // Secondary Button with sliding arrow effect
    const SecondaryButton = ({ children, onClick, type }) => (
      <button
        type={type}
        onClick={onClick}
        className="secondary-button w-1/2 py-4 px-6 bg-gray-900 text-gray-200 font-semibold rounded-lg hover:bg-gray-800 hover:scale-105 transition duration-300 flex items-center justify-center shadow-lg shadow-gray-900/40 text-lg relative"
      >
        <i className="fas fa-arrow-left button-icon-left text-gray-200"></i> {/* Arrow text color changed */}
        <span className="button-text">{children}</span>
      </button>
    );

    return (
      <>
        {step === 1 && (
          <form onSubmit={handleNext}>
            <h3 className="text-xl font-semibold mb-6 text-white neon-text-yellow">Personal Information Awaits...</h3>
            <div className="mb-6">
              <label htmlFor="fullName" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide"> {/* Text adjusted */}
                <i className="fas fa-user mr-2 text-yellow-500"></i>Full Cyber Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                placeholder="Enter your full cyber-profile name"
                className={inputClasses}
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-8">
              <label htmlFor="emailAddress" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-envelope mr-2 text-blue-500"></i>Encrypted Email Address
              </label>
              <input
                type="email"
                id="emailAddress"
                name="emailAddress"
                placeholder="your.id@mainframe.com"
                className={inputClasses}
                value={formData.emailAddress}
                onChange={handleChange}
                required
              />
            </div>
            <PrimaryButton type="submit">
              Decrypt & Proceed
            </PrimaryButton>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleNext}>
            <h3 className="text-xl font-semibold mb-6 text-white neon-text-purple">Corporate Network Access</h3>
            <div className="mb-6">
              <label htmlFor="companyName" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-building mr-2 text-purple-500"></i>Company Nexus
              </label>
              <input
                type="text"
                id="companyName"
                name="companyName"
                placeholder="Your corporate entity's designation"
                className={inputClasses}
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-6">
              <label htmlFor="contactNumber" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-phone mr-2 text-green-500"></i>Secure Comms Link
              </label>
              <input
                type="tel"
                id="contactNumber"
                name="contactNumber"
                placeholder="+91 (XX) XXXX-XXXX (India) or Global"
                className={inputClasses}
                value={formData.contactNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-8">
              <label htmlFor="siteLocation" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-map-marker-alt mr-2 text-blue-500"></i>Primary Operations Grid
              </label>
              <input
                type="text"
                id="siteLocation"
                name="siteLocation"
                placeholder="Sector, Quadrant, Nexus Point"
                className={inputClasses}
                value={formData.siteLocation}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex justify-between gap-4">
              <SecondaryButton type="button" onClick={handlePrevious}>
                Rewind Data
              </SecondaryButton>
              <PrimaryButton type="submit">
                Engage Protocols
              </PrimaryButton>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit}>
            <h3 className="text-xl font-semibold mb-6 text-white neon-text-green">Project Matrix Configuration</h3>
            <div className="mb-6">
              <label htmlFor="serviceInterest" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-handshake mr-2 text-yellow-500"></i>Desired Service Protocol
              </label>
              <select
                id="serviceInterest"
                name="serviceInterest"
                className={`${inputClasses} appearance-none pr-8 bg-no-repeat bg-right-center`}
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%23ccc' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 6.757 7.586 5.343 9l4.95 4.95z'/%3E%3C/svg%3E")`, backgroundSize: '1.25rem' }}
                value={formData.serviceInterest}
                onChange={handleChange}
                required
              >
                <option value="">Select operational module</option>
                <option value="exploration">Deep Scan Exploration</option>
                <option value="drilling">Sub-Terrain Drilling Ops</option>
                <option value="extraction">Resource Extraction Unit</option>
                <option value="consulting">Strategic AI Consulting</option>
                <option value="other">Custom Protocol Initiation</option>
              </select>
            </div>
            <div className="mb-6">
              <label className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-ruler-combined mr-2 text-purple-500"></i>Project Scale Assessment
              </label>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="projectSize"
                    value="small"
                    className="form-radio h-5 w-5 bg-gray-900 border border-gray-800 rounded-full transition duration-200 radio-neon"
                    checked={formData.projectSize === 'small'}
                    onChange={handleChange}
                    required
                  />
                  <span className="ml-2 text-gray-400 group-hover:text-white transition duration-200 text-lg">Micro-Op</span>
                </label>
                <label className="inline-flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="projectSize"
                    value="medium"
                    className="form-radio h-5 w-5 bg-gray-900 border border-gray-800 rounded-full transition duration-200 radio-neon"
                    checked={formData.projectSize === 'medium'}
                    onChange={handleChange}
                    required
                  />
                  <span className="ml-2 text-gray-400 group-hover:text-white transition duration-200 text-lg">Standard Deployment</span>
                </label>
                <label className="inline-flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="projectSize"
                    value="large"
                    className="form-radio h-5 w-5 bg-gray-900 border border-gray-800 rounded-full transition duration-200 radio-neon"
                    checked={formData.projectSize === 'large'}
                    onChange={handleChange}
                    required
                  />
                  <span className="ml-2 text-gray-400 group-hover:text-white transition duration-200 text-lg">Mega-Structure Project</span>
                </label>
              </div>
            </div>
            <div className="mb-8">
              <label htmlFor="projectDescription" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                <i className="fas fa-file-alt mr-2 text-blue-500"></i>Project Directive Log (Optional)
              </label>
              <textarea
                id="projectDescription"
                name="projectDescription"
                placeholder="Input detailed mission parameters here..."
                rows="5"
                className={`${inputClasses} resize-y`}
                value={formData.projectDescription}
                onChange={handleChange}
              ></textarea>
            </div>
            <div className="flex justify-between gap-4">
              <SecondaryButton type="button" onClick={handlePrevious}>
                Recalibrate
              </SecondaryButton>
              <PrimaryButton type="submit">
                Execute Registration
              </PrimaryButton>
            </div>
          </form>
        )}
      </>
    );
  }
};

export default AdvancedMiningRegistration;