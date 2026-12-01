import React from 'react'
import { useThemeStore } from '@/store/useThemeStore'
import { SunIcon, MoonIcon, WalletIcon } from '@/components/ui/Icons'
import styles from './Navbar.module.css'

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.brandMark}>
          <WalletIcon size={18} />
        </span>
        <span className={styles.brandName}>Nosso Caixa</span>
      </div>

      <button
        type="button"
        onClick={toggleTheme}
        className={styles.themeBtn}
        aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
      >
        {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
      </button>
    </header>
  )
}
