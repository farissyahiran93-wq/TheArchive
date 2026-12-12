import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ContactExportViewer } from './ContactExportViewer'

it('shows damaged remarks as information while preserving document controls', () => {
 const close = vi.fn()
 const { container } = render(<ContactExportViewer damaged onClose={close}/>)
 const dialog = screen.getByRole('dialog', { name: 'Daniel contacts export document' })
 expect(dialog.textContent).toContain('Unreadable')
 expect(dialog.textContent).toContain('Damaged entry in original copy.')
 expect(dialog.textContent).toContain('••• ••• ••09')
 expect(screen.queryByRole('button', { name: /remarks|analyse/i })).toBeNull()
 const sheet = container.ownerDocument.querySelector<HTMLElement>('.contact-document-sheet')!
 fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
 expect(sheet.style.fontSize).toBe('1.25rem')
 fireEvent.click(screen.getByRole('button', { name: 'Close document' }))
 expect(close).toHaveBeenCalledOnce()
})
