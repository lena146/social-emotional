import { createContext, useState, type ReactNode } from 'react'

export const PhoneHostContext = createContext<HTMLElement | null>(null)

export default function PhoneHost({ className, children }: { className: string; children: ReactNode }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  return (
    <PhoneHostContext.Provider value={host}>
      <div ref={setHost} className={`relative ${className}`}>
        {children}
      </div>
    </PhoneHostContext.Provider>
  )
}
