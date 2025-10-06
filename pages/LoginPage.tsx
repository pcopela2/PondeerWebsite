import React, { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';

// SVG Icons
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-500 hover:text-gray-700">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="w-5 h-5">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
    <path fill="none" d="M0 0h48v48H0z"></path>
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M19.393 13.732c-.086.485-.306 1.109-.533 1.637-.23.535-.508.995-.812 1.365-.36.425-.721.75-1.129.984-.399.231-.828.345-1.341.345-.563 0-1.097-.133-1.603-.399-.505-.266-.934-.618-1.285-1.056-.352-.438-.63-.962-.835-1.572h-.035c-.304.594-.657 1.093-1.061 1.498-.404.405-.884.608-1.44.608-.582 0-1.15-.174-1.705-.521-.555-.348-.995-.837-1.32-1.468-.211-.39-.36-.807-.446-1.251-.086-.444-.13-.905-.13-1.382 0-.85.181-1.664.542-2.441.36-.777.85-1.424 1.468-1.94.618-.517 1.305-.774 2.06-.774.529 0 1.05.137 1.564.412.513.275.957.641 1.331 1.097h.034c.311-.6.678-1.093 1.1-1.478.423-.385.877-.577 1.365-.577.172 0 .392.022.66.065.267.043.485.08.653.111l.139.028c.022-.24.033-.485.033-.734a4.02 4.02 0 00-.589-2.164c-.38-.59-.884-.962-1.511-1.118l.305-1.082c.62.159 1.15.449 1.591.871.442.422.774.968.995 1.637.078.29.13.626.152.998h.043c.193-.348.422-.656.69-.925.267-.269.531-.48.791-.634.33-.19.64-.285.928-.285.506 0 .977.169 1.416.506.438.337.758.797.959 1.381.146.405.219.866.219 1.383 0 .405-.05.828-.153 1.269zm-3.093-5.267c.005-.008.005-.017.005-.022a.49.49 0 00-.13-.33.48.48 0 00-.34-.136c-.144.022-.288.136-.379.25-.102.136-.141.29-.119.462.016.145.093.288.23.374.135.086.287.119.454.097.022-.008.04-.017.054-.022a.52.52 0 00.17-.181.505.505 0 00.055-.25z"/>
  </svg>
);

const GlobeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-500">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3.75h.008v.008H12v-.008zM12 15h.008v.008H12v-.008zm0 2.25h.008v.008H12v-.008zM12 12a9 9 0 110-18 9 9 0 010 18z" />
    </svg>
);

const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const shoppingImages = [
  "https://picsum.photos/seed/loginshop1/800/1200",
  "https://picsum.photos/seed/loginshop2/800/1200",
  "https://picsum.photos/seed/loginshop3/800/1200",
  "https://picsum.photos/seed/loginshop4/800/1200",
  "https://picsum.photos/seed/loginshop5/800/1200",
];

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, error: authError, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const goToPreviousImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? shoppingImages.length - 1 : prevIndex - 1
    );
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === shoppingImages.length - 1 ? 0 : prevIndex + 1
    );
  };

  useEffect(() => {
    const timer = setInterval(() => {
      goToNextImage();
    }, 7000);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentImageIndex]);


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const user = await login(email, password);
    if (user) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden lg:bg-transparent bg-gray-100">
      {/* Left Column: Form Section or Fullscreen Card Section */}
      <div className="w-full lg:w-2/5 flex flex-col lg:bg-white lg:overflow-y-auto lg:p-10 fixed inset-0 lg:static items-center justify-center lg:items-stretch lg:justify-start p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 sm:p-8 max-w-md w-full max-h-[95vh] overflow-y-auto flex flex-col lg:bg-transparent lg:rounded-none lg:shadow-none lg:border-none lg:p-0 lg:max-w-none lg:max-h-full">
          <header className="flex justify-between items-center mb-10">
            <Link to="/" className="text-2xl font-bold text-purple-600 hover:opacity-80 transition-opacity">
              Pondeer
            </Link>
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-purple-600 hover:text-purple-500">
                Register
              </Link>
            </p>
          </header>

          <main className="flex-grow flex flex-col items-center justify-center lg:items-center lg:justify-start">
            <div className="w-full max-w-sm lg:max-w-md space-y-6"> 
              <div className="flex flex-col items-center">
                <div className="bg-gray-100 rounded-full p-3 mb-4">
                  <UserIcon />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900">Login to your account</h2>
                <p className="text-sm text-gray-500 mt-1">Enter your details to login.</p>
              </div>
              
              {authError && (
                <div className="rounded-md bg-red-50 p-3">
                  <p className="text-xs font-medium text-red-700">{authError}</p>
                </div>
              )}

              <div className="flex space-x-3">
                <button type="button" disabled={isLoading} className="w-full flex items-center justify-center py-3 px-3 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50">
                  <AppleIcon /> <span className="ml-2">Apple</span>
                </button>
                <button type="button" disabled={isLoading} className="w-full flex items-center justify-center py-3 px-3 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50">
                  <GoogleIcon /> <span className="ml-2">Google</span>
                </button>
              </div>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="flex-shrink mx-2 text-xs text-gray-400">OR</span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email-address" className="block text-xs font-medium text-gray-700 mb-1">
                    Email Address<span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MailIcon />
                    </div>
                    <input
                      id="email-address"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl shadow-sm bg-gray-100 placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:bg-white sm:text-sm"
                      placeholder="hello@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-medium text-gray-700 mb-1">
                    Password<span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <LockIcon />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl shadow-sm bg-gray-100 placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 focus:bg-white sm:text-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <EyeIcon />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input id="keep-logged-in" name="keep-logged-in" type="checkbox" className="h-3 w-3 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
                    <label htmlFor="keep-logged-in" className="ml-2 block text-xs text-gray-700">Keep me logged in</label>
                  </div>
                  <Link to="#" className="text-xs font-medium text-purple-600 hover:text-purple-500">
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-gray-900 hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-700 disabled:bg-gray-400"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    "Login"
                  )}
                </button>
              </form>
            </div>
          </main>

          <footer className="flex justify-between items-center mt-10 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} Pondeer</p>
            <button className="flex items-center hover:text-gray-700">
              <GlobeIcon />
              <span className="ml-1">ENG</span>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 ml-0.5">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.23 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </button>
          </footer>
        </div>
      </div>

      {/* Right Column: Image Carousel Section */}
      <div className="hidden lg:flex lg:w-3/5 h-full items-center justify-center lg:p-12 bg-gray-50">
        <div className="w-full h-full relative rounded-2xl shadow-xl overflow-hidden">
            <img
                src={shoppingImages[currentImageIndex]}
                alt={`Shopping inspiration ${currentImageIndex + 1}`}
                className="w-full h-full object-cover transition-opacity duration-1000 ease-in-out"
            />
            <button
                onClick={goToPreviousImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-30 text-white p-2 rounded-full hover:bg-opacity-50 transition-all focus:outline-none focus:ring-2 focus:ring-white"
                aria-label="Previous image"
            >
                <ChevronLeftIcon />
            </button>
            <button
                onClick={goToNextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-30 text-white p-2 rounded-full hover:bg-opacity-50 transition-all focus:outline-none focus:ring-2 focus:ring-white"
                aria-label="Next image"
            >
                <ChevronRightIcon />
            </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
