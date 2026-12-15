import { useTheme } from "./theme-context";


export function ThemeToggle() {

   const {theme, toggleTheme } = useTheme()

  return (
    <button type='button' className="theme-toggle" onClick={toggleTheme}>
      {theme === 'light' ? '☾ Dark' : '☀️ Light'}
    </button>
  );
}
