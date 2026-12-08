import { act, useRef, useState } from 'react'
import type { Root } from 'react-dom/client'
import { createRoot } from 'react-dom/client'
import {
  createMemoryRouter,
  RouterProvider
} from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { KeepAliveOutlet } from '@/layouts/pageLayout/keepAliveOutlet'
import { useTabsStore } from '@/stores'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

function CounterPage({ label }: { label: string }) {
  const [count, setCount] = useState(0)

  return (
    <div data-testid={`page-${label}`}>
      <span>{`${label}:${count}`}</span>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        increment
      </button>
    </div>
  )
}

function KeepAliveHost() {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={containerRef}>
      <KeepAliveOutlet scrollContainerRef={containerRef} />
    </div>
  )
}

let container: HTMLDivElement
let root: Root

function renderApp(initialPath: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        Component: KeepAliveHost,
        children: [
          { path: 'a', Component: () => <CounterPage label="A" /> },
          { path: 'b', Component: () => <CounterPage label="B" /> }
        ]
      }
    ],
    { initialEntries: [initialPath] }
  )

  act(() => {
    root.render(<RouterProvider router={router} />)
  })

  return router
}

function getPage(label: string) {
  return container.querySelector<HTMLElement>(
    `[data-testid="page-${label}"]`
  )
}

function clickIncrement(label: string) {
  const page = getPage(label)

  act(() => {
    page?.querySelector('button')?.click()
  })
}

beforeEach(() => {
  localStorage.clear()
  useTabsStore.getState().reset()
  useTabsStore.getState().addTab({
    key: '/a',
    title: 'A',
    closable: true
  })
  useTabsStore.getState().addTab({
    key: '/b',
    title: 'B',
    closable: true
  })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => {
    root.unmount()
  })
  container.remove()
})

describe('keep alive outlet', () => {
  it('keeps visited pages mounted and preserves their state while hidden', async () => {
    const router = renderApp('/a')

    clickIncrement('A')
    expect(getPage('A')?.textContent).toContain('A:1')

    await act(async () => {
      await router.navigate('/b')
    })

    expect(getPage('A')).not.toBeNull()
    expect(getPage('A')?.style.display).toBe('none')
    expect(getPage('A')?.textContent).toContain('A:1')
    expect(getPage('B')?.style.display).not.toBe('none')

    clickIncrement('B')

    await act(async () => {
      await router.navigate('/a')
    })

    expect(getPage('A')?.style.display).not.toBe('none')
    expect(getPage('A')?.textContent).toContain('A:1')
    expect(getPage('B')?.style.display).toBe('none')
    expect(getPage('B')?.textContent).toContain('B:1')
  })

  it('discards the cached page after its tab is closed', async () => {
    const router = renderApp('/a')

    await act(async () => {
      await router.navigate('/b')
    })

    expect(getPage('A')).not.toBeNull()

    act(() => {
      useTabsStore.getState().closeTab('/a')
    })

    expect(getPage('A')).toBeNull()
    expect(getPage('B')?.style.display).not.toBe('none')
  })
})
