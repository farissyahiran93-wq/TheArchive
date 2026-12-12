import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Episode2DocumentViewer } from './Episode2DocumentViewer'

it('shows only the delivered source description and closes',()=>{
 const close=vi.fn()
 const {unmount}=render(<Episode2DocumentViewer id="TA-S14-EARLIER-EXPORT" onClose={close}/>)
 const doc=screen.getByRole('dialog',{name:'Earlier Contact Export'})
 expect(doc.textContent).toContain('incomplete')
 fireEvent.click(screen.getByRole('button',{name:'Close document'}))
 expect(close).toHaveBeenCalledOnce()
 unmount()
})
it('does not render a document for an unknown ID',()=>{
 render(<Episode2DocumentViewer id="UNKNOWN" onClose={()=>{}}/>)
 expect(screen.queryByRole('dialog')).toBeNull()
})
