import { act, useRef } from 'react'
import type { Root } from 'react-dom/client'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useKeepAliveScroll } from '@/layouts/pageLayout/useKeepAliveScroll'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

const OPEN_KEYS = new Set(['/a', '/b'])

function ScrollHost({ activeKey }: { activeKey: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useKeepAliveScroll(activeKey, OPEN_KEYS, containerRef)

  return (
    <div ref={containerRef} data-testid="container">
      <div data-testid="scroll" style={{ overflowY: 'auto' }}>
        <div style={{ height: 1000 }} />
      </div>
    </div>
  )
}

let container: HTMLDivElement
let root: Root

function renderHost(activeKey: string) {
  act(() => {
    root.render(<ScrollHost activeKey={activeKey} />)
  })
}

function getScrollElement() {
  return container.querySelector<HTMLElement>('[data-testid="scroll"]')
}

beforeEach(() => {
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

describe('keep alive scroll', () => {
  it('restores each page scroll position after it is hidden', () => {
    renderHost('/a')

    const scrollElement = getScrollElement()
    expect(scrollElement).not.toBeNull()

    Object.defineProperty(scrollElement, 'getClientRects', {
      value: () => [{}]
    })

    act(() => {
      scrollElement!.scrollTop = 150
      scrollElement!.dispatchEvent(new Event('scroll'))
    })

    renderHost('/b')

    act(() => {
      scrollElement!.scrollTop = 0
    })

    renderHost('/a')

    expect(scrollElement?.scrollTop).toBe(150)
  })
})
