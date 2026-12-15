import { useEffect, useMemo, type ReactNode } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { ThemeContext, type Theme } from "./theme-context";

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {

    const [theme, setTheme] = useLocalStorage<Theme>('skyline.theme', 'light');

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme])

    const value = useMemo(
        () => ({
            theme,
            toggleTheme: () => setTheme( t => t === 'light' ? 'dark' : 'light')
        }) ,
        [theme, setTheme]
    )
    

  return <ThemeContext value={value}>{children}</ThemeContext>
}
