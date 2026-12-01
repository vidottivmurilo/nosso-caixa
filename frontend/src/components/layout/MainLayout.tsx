import React from 'react'
import { NavLink, Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'
import {
  DashboardIcon,
  TransactionsIcon,
  GroupsIcon,
  ProfileIcon,
} from '@/components/ui/Icons'
import styles from './MainLayout.module.css'

const MOBILE_NAV = [
  { to: '/dashboard', label: 'Resumo', Icon: DashboardIcon },
  { to: '/transactions', label: 'Extrato', Icon: TransactionsIcon },
  { to: '/groups', label: 'Grupos', Icon: GroupsIcon },
  { to: '/profile', label: 'Perfil', Icon: ProfileIcon },
]

export const MainLayout: React.FC = () => {
  const { token } = useAuthStore()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.mainColumn}>
        <Navbar />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>

      <nav className={styles.bottomNav} aria-label="Navegação inferior">
        {MOBILE_NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.bottomNavItem} ${isActive ? styles.bottomNavItemActive : ''}`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
