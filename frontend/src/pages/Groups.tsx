import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'
import { UserPlusIcon } from '../components/ui/Icons'
import styles from './Groups.module.css'

interface Group {
  id: string
  name: string
  role?: string
  my_role?: string
}

export function Groups() {
  const navigate = useNavigate()
  const { currentGroupId, setCurrentGroup } = useAuthStore()
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [newGroupName, setNewGroupName] = useState('')
  const [creating, setCreating] = useState(false)
  const [inviteGroupId, setInviteGroupId] = useState<string | null>(null)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadGroups = async () => {
    try {
      const res = await apiFetch('/groups')
      if (!res.ok) throw new Error('Erro ao carregar grupos')
      const data: Group[] = await res.json()
      setGroups(data)

      const activeGroup = data.find((g) => g.id === useAuthStore.getState().currentGroupId)
      if (activeGroup && !useAuthStore.getState().currentGroupName) {
        useAuthStore.getState().setCurrentGroup(activeGroup.id, activeGroup.name)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar grupos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const init = async () => {
      try {
        const res = await apiFetch('/groups')
        if (!res.ok) throw new Error('Erro ao carregar grupos')
        const data: Group[] = await res.json()
        if (!active) return
        setGroups(data)

        const activeGroup = data.find((g) => g.id === useAuthStore.getState().currentGroupId)
        if (activeGroup && !useAuthStore.getState().currentGroupName) {
          useAuthStore.getState().setCurrentGroup(activeGroup.id, activeGroup.name)
        }
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'Erro ao buscar grupos')
      } finally {
        if (active) setLoading(false)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [])

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGroupName.trim()) return
    setError('')
    setSuccess('')
    setCreating(true)
    try {
      const res = await apiFetch('/groups', {
        method: 'POST',
        body: JSON.stringify({ name: newGroupName.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao criar grupo')
      setNewGroupName('')
      setSuccess(`Grupo "${data.group?.name || newGroupName.trim()}" criado com sucesso.`)
      await loadGroups()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao criar grupo')
    } finally {
      setCreating(false)
    }
  }

  const handleSelectGroup = (group: Group) => {
    setCurrentGroup(group.id, group.name)
    navigate('/dashboard')
  }

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteGroupId || !inviteEmail.trim()) return
    setError('')
    setSuccess('')
    setInviting(true)
    try {
      const res = await apiFetch(`/groups/${inviteGroupId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao enviar convite')
      setSuccess(data.message || `Convite enviado para ${inviteEmail.trim()}.`)
      setInviteEmail('')
      setInviteGroupId(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar convite')
    } finally {
      setInviting(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Meus Grupos</h1>
          <p>Selecione ou crie uma caixinha para gerenciar suas finanças</p>
        </div>
      </div>

      {error && <div className={styles.feedbackError} role="alert">{error}</div>}
      {success && <div className={styles.feedbackSuccess} role="status">{success}</div>}

      <div className={styles.card}>
        <h2>Criar novo grupo</h2>
        <form onSubmit={handleCreateGroup} className={styles.inlineForm}>
          <input
            type="text"
            className={styles.input}
            placeholder="Ex: Casa, Viagem, Família..."
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            required
          />
          <button type="submit" className={styles.button} disabled={creating}>
            {creating ? 'Criando...' : 'Criar grupo'}
          </button>
        </form>
      </div>

      {loading ? (
        <div className={styles.card}>Carregando grupos...</div>
      ) : groups.length === 0 ? (
        <div className={styles.card}>Você ainda não participa de nenhum grupo.</div>
      ) : (
        <div className={styles.groupsList}>
          {groups.map((group) => {
            const isActive = group.id === currentGroupId
            const roleLabel = group.my_role || group.role || 'MEMBER'
            return (
              <div
                key={group.id}
                className={`${styles.groupCard} ${isActive ? styles.groupCardActive : ''}`}
              >
                <div className={styles.groupHeader}>
                  <span className={styles.groupName}>{group.name}</span>
                  <span className={styles.badge}>{roleLabel}</span>
                </div>
                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.selectBtn}
                    onClick={() => handleSelectGroup(group)}
                  >
                    {isActive ? 'Grupo ativo — Dashboard' : 'Selecionar grupo'}
                  </button>
                  {roleLabel === 'OWNER' && (
                    <button
                      type="button"
                      className={styles.inviteBtn}
                      onClick={() => {
                        setInviteGroupId(inviteGroupId === group.id ? null : group.id)
                        setInviteEmail('')
                      }}
                      title="Convidar membro"
                    >
                      <UserPlusIcon size={15} />
                      <span>Convidar</span>
                    </button>
                  )}
                </div>
                {inviteGroupId === group.id && (
                  <form onSubmit={handleInviteMember} className={styles.inlineForm}>
                    <input
                      type="email"
                      className={styles.input}
                      placeholder="E-mail do convidado"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                    />
                    <button type="submit" className={styles.button} disabled={inviting}>
                      {inviting ? 'Enviando...' : 'Enviar'}
                    </button>
                  </form>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
