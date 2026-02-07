import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [iconColor, setIconColor] = useState("black");

  useEffect(() => {
    const link = document.getElementById("theme-css");
    link.href = `/themes/${theme}.css`;

    setIconColor(theme == "dark" ? "blue" : "black");
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        iconColor
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
