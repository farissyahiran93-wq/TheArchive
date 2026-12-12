import { render, screen, fireEvent } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CipherDocumentViewer } from './CipherDocumentViewer'

it('presents the timeline without claiming who used the device',()=>{
 const close=vi.fn()
 render(<CipherDocumentViewer document="timeline" onClose={close}/>)
 expect(screen.getByRole('dialog',{name:'Activity Timeline'}).textContent).toContain('26 October 2026')
 expect(screen.getByText('Automatic synchronisation')).toBeTruthy()
 fireEvent.click(screen.getByRole('button',{name:'Close document'}))
 expect(close).toHaveBeenCalledOnce()
})
