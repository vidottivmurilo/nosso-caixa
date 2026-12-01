import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useThemeStore } from '@/store/useThemeStore'
import {
  DashboardIcon,
  TransactionsIcon,
  GroupsIcon,
  ProfileIcon,
  SunIcon,
  MoonIcon,
  LogOutIcon,
  WalletIcon,
} from '@/components/ui/Icons'
import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/transactions', label: 'Transações', Icon: TransactionsIcon },
  { to: '/groups', label: 'Grupos', Icon: GroupsIcon },
  { to: '/profile', label: 'Perfil', Icon: ProfileIcon },
]

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()

  return (
    <aside className={styles.sidebar} aria-label="Navegação principal">
      <div className={styles.brand}>
        <span className={styles.brandMark}>
          <WalletIcon size={20} />
        </span>
        <div>
          <span className={styles.brandName}>Nosso Caixa</span>
          <span className={styles.brandSub}>Gestão familiar</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button
          type="button"
          onClick={toggleTheme}
          className={styles.themeBtn}
          aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
        >
          {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
          <span>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
        </button>

        {user && (
          <div className={styles.userRow}>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user.name}</span>
              <span className={styles.userEmail}>{user.email}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              className={styles.logoutBtn}
              title="Sair"
              aria-label="Sair da conta"
            >
              <LogOutIcon size={17} />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
