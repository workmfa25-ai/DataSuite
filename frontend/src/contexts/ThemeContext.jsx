import React, { createContext, useEffect, useContext } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const theme = 'dark'; // Always set to dark

  useEffect(() => {
    document.documentElement.classList.add('dark'); // Always add dark class
    document.documentElement.classList.remove('light'); // Ensure light class is removed
    localStorage.setItem('theme', 'dark'); // Save dark theme to localStorage
  }, []); // Empty dependency array to run once

  // Removed toggleTheme function

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme: () => {} }}> {/* Provide a no-op toggleTheme */}
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);