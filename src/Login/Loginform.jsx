import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const CyberpunkLoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get the path user was trying to access before login
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Basic validation
      if (!formData.email || !formData.password) {
        alert('Please fill in all fields');
        return;
      }
      
      // Set authentication status
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userToken', 'demo-token-' + Date.now());
      localStorage.setItem('userEmail', formData.email);
      
      // Navigate to the page user was trying to access or dashboard
      navigate(from === '/auth/login' ? '/' : from, { replace: true });
      
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  };

  const neonColors = {
    yellow: 'rgb(255, 255, 0)',
    blue: 'rgb(0, 255, 255)',
    purple: 'rgb(255, 0, 255)',
    green: 'rgb(0, 255, 0)',
    grayNeon: 'rgba(200, 200, 200, 0.7)',
    darkBlue: 'rgb(0, 100, 200)',
  };

  const customStyles = `
    @keyframes neonGlowYellow {
      0%, 100% { box-shadow: 0 0 5px ${neonColors.yellow}, 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow}; }
      50% { box-shadow: 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow}, 0 0 30px ${neonColors.yellow}, 0 0 40px ${neonColors.yellow}; }
    }
    @keyframes neonGlowBlue {
      0%, 100% { box-shadow: 0 0 5px ${neonColors.blue}, 0 0 10px ${neonColors.blue}, 0 0 20px ${neonColors.blue}; }
      50% { box-shadow: 0 0 10px ${neonColors.blue}, 0 0 20px ${neonColors.blue}, 0 0 30px ${neonColors.blue}, 0 0 40px ${neonColors.blue}; }
    }
    @keyframes neonGlowPurple {
      0%, 100% { box-shadow: 0 0 5px ${neonColors.purple}, 0 0 10px ${neonColors.purple}, 0 0 20px ${neonColors.purple}; }
      50% { box-shadow: 0 0 10px ${neonColors.purple}, 0 0 20px ${neonColors.purple}, 0 0 30px ${neonColors.purple}, 0 0 40px ${neonColors.purple}; }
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
      border-radius: 0.75rem;
      padding: 2px;
      background: linear-gradient(45deg, ${neonColors.blue}, ${neonColors.purple}, ${neonColors.yellow});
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
      transform: scale(1.02);
      animation: pulseBorder 2s infinite alternate;
    }

    @keyframes pulseBorder {
      0% { filter: brightness(1); }
      100% { filter: brightness(1.5); }
    }

    .input-neon-focus:focus {
      outline: none;
      box-shadow: 0 0 0 2px rgba(0, 0, 0, 0), 0 0 0 4px ${neonColors.blue}, 0 0 15px ${neonColors.blue} !important;
      border-color: transparent !important;
    }

    .primary-button {
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .primary-button .button-text {
      position: relative;
      z-index: 1;
      transition: transform 0.3s ease-out;
    }

    .primary-button .button-icon-right {
      position: absolute;
      right: 15px;
      opacity: 0;
      transform: translateX(20px);
      transition: all 0.3s ease-out;
      font-size: 1.25em;
    }

    .primary-button:hover .button-text {
      transform: translateX(-15px);
    }

    .primary-button:hover .button-icon-right {
      opacity: 1;
      transform: translateX(0);
    }

    .button-neon-glow:hover {
      animation: neonGlowYellow 1.5s infinite alternate;
    }

    .secondary-button {
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .secondary-button .button-text {
      position: relative;
      z-index: 1;
      transition: transform 0.3s ease-out;
    }

    .secondary-button .button-icon {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      opacity: 0;
      transition: all 0.3s ease-out;
      font-size: 1.25em;
    }

    .secondary-button:hover .button-text {
      transform: translateY(-5px);
    }

    .secondary-button:hover .button-icon {
      opacity: 1;
      transform: translateX(-50%) translateY(5px);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fadeIn 0.5s ease-out forwards;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .animate-slide-in {
      animation: slideIn 0.6s ease-out forwards;
    }

    .nav-item-glow:hover {
      text-shadow: 0 0 8px ${neonColors.blue}, 0 0 15px ${neonColors.blue};
      color: ${neonColors.blue};
      cursor: pointer;
    }

    .nav-button-glow:hover {
      box-shadow: 0 0 10px ${neonColors.yellow}, 0 0 20px ${neonColors.yellow};
      background-color: ${neonColors.yellow};
      color: black;
      cursor: pointer;
    }

    .checkbox-neon:checked {
      background-color: ${neonColors.yellow} !important;
      border-color: ${neonColors.yellow} !important;
      box-shadow: 0 0 5px ${neonColors.yellow}, 0 0 10px ${neonColors.yellow} !important;
    }

    .toggle-button:hover {
      animation: neonGlowPurple 1.5s infinite alternate;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-10px) rotate(2deg); }
    }

    .floating-icon {
      animation: float 3s ease-in-out infinite;
    }

    .password-toggle {
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .password-toggle:hover {
      color: ${neonColors.yellow} !important;
      text-shadow: 0 0 5px ${neonColors.yellow};
    }

    .social-button:hover {
      animation: neonGlowBlue 1.5s infinite alternate;
    }

    .left-section-glow::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(45deg, rgba(0, 255, 255, 0.05), rgba(255, 0, 255, 0.05));
      mixBlendMode: screen;
      pointer-events: none;
    }

    .feature-card:hover {
      transform: translateY(-5px) scale(1.05);
      box-shadow: 0 0 20px rgba(0, 255, 255, 0.4);
    }
  `;

  const inputClasses = "w-full p-4 rounded-lg bg-gray-900 text-white border border-gray-800 focus:outline-none focus:ring-4 focus:ring-opacity-50 input-neon-focus transition duration-300 text-lg placeholder-gray-600";

  const PrimaryButton = ({ children, onClick, type }) => (
    <button
      type={type}
      onClick={onClick}
      className="primary-button w-full py-4 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 hover:scale-105 transition duration-300 flex items-center justify-center shadow-lg button-neon-glow text-lg relative"
    >
      <span className="button-text">{children}</span>
      <i className="fas fa-arrow-right button-icon-right text-black"></i>
    </button>
  );

  const SecondaryButton = ({ children, onClick, type }) => (
    <button
      type={type}
      onClick={onClick}
      className="secondary-button w-full py-3 px-6 bg-gray-900 text-gray-200 font-semibold rounded-lg hover:bg-gray-800 hover:scale-105 transition duration-300 flex items-center justify-center shadow-lg shadow-gray-900/40 text-base relative toggle-button"
    >
      <span className="button-text">{children}</span>
      <i className="fas fa-sync-alt button-icon text-purple-400"></i>
    </button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-black text-white flex flex-col p-0 relative overflow-hidden">
      <style>{customStyles}</style>
      
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" integrity="sha512-Fo3rlalTjsF0+7x95bV4P1Wn+e6Z4M5Z5W5Q5R5R7N7N9X9Y7X5Z5V7W5X5L5U5I5O5P5Q5R5S5T5U5V5W5X5Y5Z5AA==" crossOrigin="anonymous" referrerPolicy="no-referrer" />

      {/* Background grid pattern */}
      <div className="absolute inset-0 z-0 opacity-10" style={{
        backgroundImage: 'linear-gradient(to right, #080808 1px, transparent 1px), linear-gradient(to bottom, #080808 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        maskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
      }}></div>

      {/* Navbar */}
      <nav className="w-full bg-black bg-opacity-90 backdrop-blur-sm border-b-2 border-gray-900 shadow-xl z-20 py-4 px-8 flex justify-between items-center relative">
        <div className="text-3xl font-bold text-white neon-text-blue">
          GeoBlast <span className="neon-text-yellow">Excellence</span>
        </div>

        <div className="hidden md:flex space-x-8 items-center">
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">Home</a>
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">Services</a>
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">About Us</a>
          <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow">Contact</a>
          <button className="py-2 px-6 bg-yellow-600 text-black font-semibold rounded-lg hover:bg-yellow-700 transition duration-300 nav-button-glow">
            Register
          </button>
        </div>

        <div className="md:hidden">
          <button onClick={toggleMobileMenu} className="text-white text-2xl focus:outline-none">
            <i className={isMobileMenuOpen ? "fas fa-times" : "fas fa-bars"}></i>
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="absolute top-full left-0 w-full bg-black bg-opacity-95 backdrop-blur-lg border-t-2 border-gray-900 md:hidden flex flex-col items-center py-4 space-y-4 animate-fade-in">
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">Home</a>
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">Services</a>
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">About Us</a>
            <a href="#" className="text-gray-400 hover:text-blue-300 transition duration-300 nav-item-glow text-lg">Contact</a>
            <button className="py-2 px-6 bg-yellow-600 text-black font-semibold rounded-lg hover:bg-yellow-700 transition duration-300 nav-button-glow">
              Register
            </button>
          </div>
        )}
      </nav>

      {/* Main Content - Two Column Layout */}
      <div className="flex-1 flex">
        {/* Left Section - Drilling & Blasting Showcase */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden border-r-2 border-gray-900">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')`
            }}
          ></div>
          
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
          
          {/* Neon Overlay Effect */}
          <div className="absolute inset-0 left-section-glow"></div>

          {/* Content */}
          <div className="relative z-10 p-12 flex flex-col justify-end text-white">
            <h1 className="text-6xl font-bold mb-6 neon-text-blue leading-tight">
              Professional <span className="neon-text-yellow">Mining</span><br />
              <span className="neon-text-purple">Solutions</span>
            </h1>
            
            <p className="text-gray-300 text-xl mb-12 leading-relaxed">
              Leading the industry with cutting-edge drilling and blasting technologies. 
              Experience precision, safety, and efficiency in every operation.
            </p>

            {/* Feature Grid */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              {/* Drilling Card */}
              <div className="bg-black/60 backdrop-blur-sm p-6 rounded-lg border border-gray-800 feature-card transition-all duration-300 hover:border-blue-500">
                <div className="mb-4">
                  <i className="fas fa-drill text-4xl text-blue-400 neon-text-blue"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2 neon-text-blue">Precision Drilling</h3>
                <p className="text-gray-400 text-sm">Advanced drilling techniques with millimeter accuracy</p>
              </div>

              {/* Blasting Card */}
              <div className="bg-black/60 backdrop-blur-sm p-6 rounded-lg border border-gray-800 feature-card transition-all duration-300 hover:border-yellow-500">
                <div className="mb-4">
                  <i className="fas fa-bomb text-4xl text-yellow-400 neon-text-yellow"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2 neon-text-yellow">Safe Blasting</h3>
                <p className="text-gray-400 text-sm">Controlled explosions with maximum safety protocols</p>
              </div>

              {/* Equipment Card */}
              <div className="bg-black/60 backdrop-blur-sm p-6 rounded-lg border border-gray-800 feature-card transition-all duration-300 hover:border-purple-500">
                <div className="mb-4">
                  <i className="fas fa-cogs text-4xl text-purple-400 neon-text-purple"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2 neon-text-purple">Modern Equipment</h3>
                <p className="text-gray-400 text-sm">State-of-the-art machinery and technology</p>
              </div>

              {/* Safety Card */}
              <div className="bg-black/60 backdrop-blur-sm p-6 rounded-lg border border-gray-800 feature-card transition-all duration-300 hover:border-green-500">
                <div className="mb-4">
                  <i className="fas fa-hard-hat text-4xl text-green-400 neon-text-green"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2 neon-text-green">Safety First</h3>
                <p className="text-gray-400 text-sm">Comprehensive safety measures and protocols</p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-800">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400 neon-text-blue">1000+</div>
                <div className="text-xs text-gray-500">Projects Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400 neon-text-yellow">99.9%</div>
                <div className="text-xs text-gray-500">Safety Record</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400 neon-text-purple">15+</div>
                <div className="text-xs text-gray-500">Years Experience</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
          {/* Background grid for form section */}
          <div className="absolute inset-0 z-0 opacity-5" style={{
            backgroundImage: 'linear-gradient(to right, #1a1a1a 1px, transparent 1px), linear-gradient(to bottom, #1a1a1a 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          }}></div>

          <div className="max-w-md w-full relative z-10">
            {/* Login Form Card */}
            <div className="relative bg-black/80 backdrop-blur-lg p-8 rounded-xl border-2 border-gray-900 shadow-2xl card-neon-effect animate-slide-in">
              <div className="relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="mb-4">
                    <i className="fas fa-user-astronaut text-6xl text-blue-400 neon-text-blue floating-icon"></i>
                  </div>
                  <h2 className="text-4xl font-bold mb-2 text-white neon-text-blue">
                    {isLogin ? 'Login' : 'Registration'}
                  </h2>
                  <p className="text-gray-500 text-sm tracking-wide">
                    {isLogin ? 'Enter your credentials to access your account' : 'Create a new account to get started'}
                  </p>
                </div>

                {/* Form */}
                <div className="space-y-6">
                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                      <i className="fas fa-envelope mr-2 text-blue-500"></i>Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email address"
                      className={inputClasses}
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Password Field */}
                  <div>
                    <label htmlFor="password" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                      <i className="fas fa-lock mr-2 text-purple-500"></i>Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        className={`${inputClasses} pr-12`}
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password (for registration) */}
                  {!isLogin && (
                    <div className="animate-fade-in">
                      <label htmlFor="confirmPassword" className="block text-gray-400 text-sm font-medium mb-2 tracking-wide">
                        <i className="fas fa-shield-alt mr-2 text-green-500"></i>Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="confirmPassword"
                          name="confirmPassword"
                          placeholder="Confirm your password"
                          className={`${inputClasses} pr-12`}
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                        />
                        <button
                          type="button"
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 password-toggle"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Remember Me / Options */}
                  {isLogin && (
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center cursor-pointer group">
                        <input
                          type="checkbox"
                          name="rememberMe"
                          className="form-checkbox h-5 w-5 bg-gray-900 border border-gray-800 rounded checkbox-neon transition duration-200"
                          checked={formData.rememberMe}
                          onChange={handleChange}
                        />
                        <span className="ml-2 text-gray-400 group-hover:text-white transition duration-200">
                          Remember me
                        </span>
                      </label>
                      <a href="#" className="text-blue-400 hover:text-blue-300 text-sm transition duration-300 nav-item-glow">
                        Forgot password?
                      </a>
                    </div>
                  )}

                  {/* Submit Button */}
                  <PrimaryButton type="button" onClick={handleSubmit}>
                    {isLogin ? 'Login' : 'Register'}
                  </PrimaryButton>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-800"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-black text-gray-500">or continue with</span>
                    </div>
                  </div>

                  {/* Social Login Options */}
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      className="flex items-center justify-center py-3 px-4 bg-gray-900 text-gray-200 rounded-lg hover:bg-gray-800 transition duration-300 border border-gray-800 group social-button"
                    >
                      <i className="fab fa-google text-red-400 mr-2 group-hover:text-red-300"></i>
                      <span className="text-sm">Google</span>
                    </button>
                    <button
                      type="button"
                      className="flex items-center justify-center py-3 px-4 bg-gray-900 text-gray-200 rounded-lg hover:bg-gray-800 transition duration-300 border border-gray-800 group social-button"
                    >
                      <i className="fab fa-github text-purple-400 mr-2 group-hover:text-purple-300"></i>
                      <span className="text-sm">GitHub</span>
                    </button>
                  </div>

                  {/* Toggle Login/Register */}
                  <div className="mt-6">
                    <SecondaryButton type="button" onClick={toggleMode}>
                      {isLogin ? 'Create Account' : 'Already have an account?'}
                    </SecondaryButton>
                  </div>
                </div>

                {/* Footer Text */}
                <div className="mt-8 text-center">
                  <p className="text-gray-600 text-xs">
                    Protected by <span className="text-blue-400 neon-text-blue">SSL Encryption</span> • 
                    <span className="text-purple-400 neon-text-purple"> Secure Authentication</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CyberpunkLoginForm;