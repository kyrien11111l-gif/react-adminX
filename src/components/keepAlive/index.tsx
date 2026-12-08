import { Activity } from 'react'
import type { ReactNode } from 'react'

export interface KeepAliveEntry {
  key: string
  node: ReactNode
}

interface KeepAliveProps {
  activeKey: string
  entries: readonly KeepAliveEntry[]
}

export function KeepAlive({ activeKey, entries }: KeepAliveProps) {
  return (
    <>
      {entries.map((entry) => (
        <Activity
          key={entry.key}
          mode={entry.key === activeKey ? 'visible' : 'hidden'}
          name={entry.key}
        >
          {entry.node}
        </Activity>
      ))}
    </>
  )
}
