import { Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { sar, uid } from '../../lib/format'
import type { LineItem } from '../../types'

export function ItemsEditor({ items, onChange }: { items: LineItem[]; onChange: (v: LineItem[]) => void }) {
  const { t } = useApp()
  const upd = (id: string, patch: Partial<LineItem>) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  return (
    <div>
      <p className="field-label">{t('items')}</p>
      <ul className="m-0 list-none space-y-3 p-0">
        {items.map((it, n) => (
          <li key={it.id} className="rounded-md border border-line bg-paper p-3">
            <textarea className="field" rows={2} dir="auto" aria-label={`${t('description')} ${n + 1}`} value={it.desc} onChange={(e) => upd(it.id, { desc: e.target.value })} />
            <div className="mt-2 flex items-end gap-2">
              <label className="w-16">
                <span className="field-label">{t('unit')}</span>
                <input className="field" dir="auto" value={it.unit ?? ''} onChange={(e) => upd(it.id, { unit: e.target.value })} />
              </label>
              <label className="w-20">
                <span className="field-label">{t('qty')}</span>
                <input className="field" type="number" min={0} step="any" dir="ltr" value={it.qty} onChange={(e) => upd(it.id, { qty: Number(e.target.value) })} />
              </label>
              <label className="flex-1">
                <span className="field-label">{t('unitPrice')}</span>
                <input className="field" type="number" min={0} step="any" dir="ltr" value={it.price} onChange={(e) => upd(it.id, { price: Number(e.target.value) })} />
              </label>
              <p className="ltr-num m-0 pb-2 text-sm font-bold text-heading" aria-label={t('lineTotal')}>{sar(it.qty * it.price)}</p>
              <button
                onClick={() => onChange(items.filter((i) => i.id !== it.id))}
                disabled={items.length === 1}
                className="grid size-10 shrink-0 place-items-center rounded-md text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 disabled:opacity-30"
                aria-label={`${t('remove')} ${n + 1}`}
              >
                <Trash2 size={18} aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button onClick={() => onChange([...items, { id: uid(), desc: '', qty: 1, price: 0, unit: '' }])} className="mt-3 inline-flex items-center gap-2 rounded-md border border-heading px-3 py-2 text-sm font-bold text-heading hover:bg-navy hover:text-white">
        <Plus size={16} aria-hidden /> {t('addRow')}
      </button>
    </div>
  )
}
