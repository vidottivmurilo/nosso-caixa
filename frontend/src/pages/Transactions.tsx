import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { apiFetch } from '../services/api'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
} from '../components/ui/Icons'
import styles from './Transactions.module.css'

interface Category {
  id: string
  name: string
  type: 'INCOME' | 'EXPENSE'
}

interface Transaction {
  id: string
  description: string
  amount: number
  type: 'INCOME' | 'EXPENSE'
  date: string
  category: Category
  user: { name: string }
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)

const formatDate = (dateString: string) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(dateString))

const MONTHS = [
  { value: 1, label: 'Janeiro' }, { value: 2, label: 'Fevereiro' },
  { value: 3, label: 'Março' }, { value: 4, label: 'Abril' },
  { value: 5, label: 'Maio' }, { value: 6, label: 'Junho' },
  { value: 7, label: 'Julho' }, { value: 8, label: 'Agosto' },
  { value: 9, label: 'Setembro' }, { value: 10, label: 'Outubro' },
  { value: 11, label: 'Novembro' }, { value: 12, label: 'Dezembro' },
]

export function Transactions() {
  const currentGroupId = useAuthStore((state) => state.currentGroupId)

  const currentDate = new Date()
  const [month, setMonth] = useState(currentDate.getMonth() + 1)
  const [year, setYear] = useState(currentDate.getFullYear())
  const [showPicker, setShowPicker] = useState(false)

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [txType, setTxType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE')
  const [txDesc, setTxDesc] = useState('')
  const [txAmount, setTxAmount] = useState('')
  const [txCategory, setTxCategory] = useState('')
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [isAiModalOpen, setIsAiModalOpen] = useState(false)
  const [aiText, setAiText] = useState('')
  const [isAiSubmitting, setIsAiSubmitting] = useState(false)

  const [feedbackError, setFeedbackError] = useState('')
  const [feedbackSuccess, setFeedbackSuccess] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const loadTransactions = useCallback(async () => {
    if (!currentGroupId) return
    const response = await apiFetch(`/transactions/group/${currentGroupId}?month=${month}&year=${year}`)
    if (response.ok) {
      setTransactions(await response.json())
    }
  }, [currentGroupId, month, year])

  useEffect(() => {
    apiFetch('/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(console.error)
  }, [])

  useEffect(() => {
    if (!currentGroupId) return
    let active = true
    const init = async () => {
      try {
        const response = await apiFetch(`/transactions/group/${currentGroupId}?month=${month}&year=${year}`)
        if (response.ok && active) {
          setTransactions(await response.json())
        }
      } catch (err) {
        console.error(err)
      } finally {
        if (active) setLoading(false)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [currentGroupId, month, year])

  const handleDelete = async (id: string) => {
    setFeedbackError('')
    setFeedbackSuccess('')
    try {
      const response = await apiFetch(`/transactions/${id}`, { method: 'DELETE' })
      if (response.ok) {
        setTransactions((prev) => prev.filter((t) => t.id !== id))
        setConfirmDeleteId(null)
        setFeedbackSuccess('Lançamento excluído.')
      } else {
        setFeedbackError('Erro ao excluir lançamento.')
      }
    } catch {
      setFeedbackError('Erro ao excluir lançamento.')
    }
  }

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!txDesc || !txAmount || !txCategory || !currentGroupId) return
    setFeedbackError('')
    setFeedbackSuccess('')
    setIsSubmitting(true)
    try {
      const response = await apiFetch('/transactions', {
        method: 'POST',
        body: JSON.stringify({
          description: txDesc,
          amount: Number(txAmount.replace(',', '.')),
          type: txType,
          categoryId: txCategory,
          groupId: currentGroupId,
          date: txDate,
        }),
      })
      if (response.ok) {
        setIsModalOpen(false)
        setTxDesc('')
        setTxAmount('')
        await loadTransactions()
        setFeedbackSuccess('Lançamento criado com sucesso.')
      } else {
        const err = await response.json()
        setFeedbackError(err.error || 'Erro ao criar lançamento')
      }
    } catch {
      setFeedbackError('Erro de conexão ao criar lançamento')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateAi = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!aiText.trim() || !currentGroupId) return
    setFeedbackError('')
    setFeedbackSuccess('')
    setIsAiSubmitting(true)
    try {
      const response = await apiFetch('/ai/parse-transaction', {
        method: 'POST',
        body: JSON.stringify({ text: aiText.trim(), groupId: currentGroupId }),
      })
      const data = await response.json()
      if (response.ok) {
        setAiText('')
        setIsAiModalOpen(false)
        await loadTransactions()
        setFeedbackSuccess(
          `IA registrou: ${data.ai_raw_data.description} (${formatCurrency(data.ai_raw_data.amount)})`
        )
      } else {
        setFeedbackError(data.error || 'Erro ao processar com a IA')
      }
    } catch {
      setFeedbackError('Erro de conexão ao usar a Inteligência Artificial')
    } finally {
      setIsAiSubmitting(false)
    }
  }

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12)
      setYear((y) => y - 1)
    } else {
      setMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1)
      setYear((y) => y + 1)
    } else {
      setMonth((m) => m + 1)
    }
  }

  if (!currentGroupId) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <h2>Nenhum grupo selecionado</h2>
          <p>Selecione um grupo para visualizar ou criar lançamentos.</p>
          <Link to="/groups" className={styles.button} style={{ marginTop: 14 }}>
            Ir para Meus Grupos
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Lançamentos</h1>
          <p>Gerencie as entradas e saídas do mês</p>
        </div>

        <div className={styles.actions}>
          <div className={styles.monthSelector}>
            <button type="button" onClick={handlePrevMonth} className={styles.monthButton} aria-label="Mês anterior">
              <ChevronLeftIcon size={16} />
            </button>
            <button type="button" className={styles.monthLabel} onClick={() => setShowPicker(!showPicker)}>
              {MONTHS.find((m) => m.value === month)?.label} {year}
            </button>
            <button type="button" onClick={handleNextMonth} className={styles.monthButton} aria-label="Mês seguinte">
              <ChevronRightIcon size={16} />
            </button>
          </div>

          <button type="button" className={`${styles.button} ${styles.aiButton}`} onClick={() => setIsAiModalOpen(true)}>
            <SparklesIcon size={16} />
            <span>IA</span>
          </button>

          <button type="button" className={styles.button} onClick={() => setIsModalOpen(true)}>
            <PlusIcon size={16} />
            <span>Novo</span>
          </button>
        </div>
      </div>

      {showPicker && (
        <div className={styles.filters}>
          <div className={styles.monthSelector}>
            <button type="button" className={styles.monthButton} onClick={() => setYear((y) => y - 1)} aria-label="Ano anterior">
              <ChevronLeftIcon size={14} />
            </button>
            <span className={styles.monthLabel}>{year}</span>
            <button type="button" className={styles.monthButton} onClick={() => setYear((y) => y + 1)} aria-label="Próximo ano">
              <ChevronRightIcon size={14} />
            </button>
          </div>
          <div className={styles.actions}>
            {MONTHS.map((m) => (
              <button
                type="button"
                key={m.value}
                className={m.value === month ? styles.button : styles.cancelBtn}
                onClick={() => {
                  setMonth(m.value)
                  setShowPicker(false)
                }}
              >
                {m.label.substring(0, 3)}
              </button>
            ))}
          </div>
        </div>
      )}

      {feedbackError && <div className={styles.error} role="alert">{feedbackError}</div>}
      {feedbackSuccess && <div className={styles.emptyState} role="status">{feedbackSuccess}</div>}

      <div className={styles.list}>
        {loading ? (
          <div className={styles.loading}>Carregando lançamentos...</div>
        ) : transactions.length === 0 ? (
          <div className={styles.emptyState}>Nenhum lançamento neste mês.</div>
        ) : (
          transactions.map((t) => (
            <div key={t.id} className={styles.item}>
              <div className={styles.itemLeft}>
                <div className={styles.itemTitle}>{t.description}</div>
                <div className={styles.itemMeta}>
                  {formatDate(t.date)} • {t.category.name} • {t.user.name.split(' ')[0]}
                </div>
              </div>
              <div className={styles.itemRight}>
                <span className={`${styles.amount} tabular-nums ${t.type === 'INCOME' ? styles.income : styles.expense}`}>
                  {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
                {confirmDeleteId === t.id ? (
                  <button type="button" className={styles.deleteBtn} onClick={() => handleDelete(t.id)}>
                    Confirmar
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => setConfirmDeleteId(t.id)}
                    aria-label="Excluir lançamento"
                  >
                    <TrashIcon size={15} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Novo Lançamento</h2>
            <form onSubmit={handleCreateManual} className={styles.form}>
              <div className={styles.field}>
                <label>Tipo</label>
                <select value={txType} onChange={(e) => setTxType(e.target.value as 'EXPENSE' | 'INCOME')}>
                  <option value="EXPENSE">Despesa (Saída)</option>
                  <option value="INCOME">Receita (Entrada)</option>
                </select>
              </div>
              <div className={styles.field}>
                <label>Descrição</label>
                <input type="text" value={txDesc} onChange={(e) => setTxDesc(e.target.value)} required />
              </div>
              <div className={styles.field}>
                <label>Valor (R$)</label>
                <input type="text" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} placeholder="0,00" required />
              </div>
              <div className={styles.field}>
                <label>Categoria</label>
                <select value={txCategory} onChange={(e) => setTxCategory(e.target.value)} required>
                  <option value="">Selecione...</option>
                  {categories
                    .filter((c) => c.type === txType)
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
              </div>
              <div className={styles.field}>
                <label>Data</label>
                <input type="date" value={txDate} onChange={(e) => setTxDate(e.target.value)} required />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.button} disabled={isSubmitting}>
                  {isSubmitting ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAiModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Lançamento por IA</h2>
            <form onSubmit={handleCreateAi} className={styles.form}>
              <div className={styles.field}>
                <label>Descreva em linguagem natural</label>
                <textarea
                  rows={3}
                  value={aiText}
                  onChange={(e) => setAiText(e.target.value)}
                  placeholder="Ex: Gastei 85 reais no mercado hoje"
                  required
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsAiModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.button} disabled={isAiSubmitting}>
                  {isAiSubmitting ? 'Processando...' : 'Registrar com IA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
