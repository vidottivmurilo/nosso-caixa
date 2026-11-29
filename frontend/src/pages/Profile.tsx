import { useAuthStore } from '../store/useAuthStore'
import { useThemeStore } from '../store/useThemeStore'
import { SunIcon, MoonIcon, LogOutIcon } from '../components/ui/Icons'
import styles from './Profile.module.css'

export function Profile() {
  const { user, currentGroupName, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Meu Perfil</h1>
        <p>Informações da sua conta e preferências de exibição</p>
      </div>

      <div className={styles.card}>
        <h2>Dados da conta</h2>
        <div className={styles.infoGrid}>
          <div className={styles.infoRow}>
            <span className={styles.label}>Nome</span>
            <span className={styles.value}>{user?.name || '—'}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>E-mail</span>
            <span className={styles.value}>{user?.email || '—'}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Grupo ativo</span>
            <span className={styles.value}>{currentGroupName || 'Nenhum selecionado'}</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <h2>Aparência</h2>
        <div className={styles.prefRow}>
          <div>
            <p className={styles.prefTitle}>Tema da interface</p>
            <p className={styles.prefDesc}>
              Atual: {theme === 'dark' ? 'Escuro' : 'Claro'}
            </p>
          </div>
          <button type="button" onClick={toggleTheme} className={styles.themeBtn}>
            {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
            <span>{theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}</span>
          </button>
        </div>
      </div>

      <div className={styles.card}>
        <button type="button" onClick={logout} className={styles.logoutBtn}>
          <LogOutIcon size={18} />
          <span>Sair da conta</span>
        </button>
      </div>
    </div>
  )
}
