import { useApp } from '../context/AppContext'

export function Toast() {
  const { toastMsg } = useApp()
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 start-1/2 z-[70] -translate-x-1/2 rounded-md bg-navy px-5 py-3 text-sm font-bold text-white shadow-xl transition-all rtl:translate-x-1/2 print:hidden ${
        toastMsg ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      {toastMsg}
    </div>
  )
}
