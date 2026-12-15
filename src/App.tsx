import { NavLink, Outlet, useNavigation } from 'react-router';
import { AppShell } from './ui/AppShell';
import { ThemeToggle } from './ui/theme/ThemeToggle';
import { BasketBadge } from './features/basket/BasketBadge';

export default function App() {

  const navigation = useNavigation();
  const busy = navigation.state === 'loading';

  return (
   <AppShell brand='Skyline' actions={
    <>
      <span>flights, simplified</span>
      <nav className='nav'>
        <NavLink to='/flights'>Flights</NavLink>
        <NavLink to='/bookings'>Bookings</NavLink>
        <NavLink to='/about'>About</NavLink>
      </nav>
      <BasketBadge />
      <ThemeToggle />
    </>
   }>
    <div className={busy ? 'busy' : undefined}>
      <Outlet />
    </div>
   </AppShell>
  );
}
