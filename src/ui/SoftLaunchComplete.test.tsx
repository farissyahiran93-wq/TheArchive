import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SoftLaunchComplete } from './SoftLaunchComplete'

vi.mock('../backend/cloudRegistration',()=>({registerPlayerInterest:vi.fn()}))
import { registerPlayerInterest } from '../backend/cloudRegistration'

beforeEach(()=>vi.clearAllMocks())
afterEach(cleanup)
it('requires voluntary consent and keeps return available on failure', async()=>{
 vi.mocked(registerPlayerInterest).mockRejectedValueOnce(new Error('offline'))
 const onReturn=vi.fn()
 render(<SoftLaunchComplete requestId="request" onReturn={onReturn}/>)
 const interest=screen.getByRole('button',{name:"I'm Interested in Chapter 2"})
 expect(interest).toBeDisabled()
 fireEvent.click(screen.getByRole('checkbox'))
 fireEvent.click(interest)
 await screen.findByRole('alert')
 expect(registerPlayerInterest).toHaveBeenCalledWith('request','CHAPTER_2')
 fireEvent.click(screen.getByRole('button',{name:'RETURN HOME'}))
 expect(onReturn).toHaveBeenCalledOnce()
})
it('shows success and prevents duplicate submissions in the current view', async()=>{
 vi.mocked(registerPlayerInterest).mockResolvedValueOnce(undefined)
 render(<SoftLaunchComplete requestId="request" onReturn={()=>{}}/>)
 fireEvent.click(screen.getByRole('checkbox'))
 fireEvent.click(screen.getByRole('button',{name:"I'm Interested in Chapter 2"}))
 await waitFor(()=>expect(screen.getByRole('button',{name:'Chapter 2 interest registered'})).toBeDisabled())
 expect(registerPlayerInterest).toHaveBeenCalledOnce()
})
it('can return to the main menu without registering interest',()=>{
 const onMenu=vi.fn()
 render(<SoftLaunchComplete onReturn={()=>{}} onMenu={onMenu}/> )
 fireEvent.click(screen.getByRole('button',{name:'RETURN TO MAIN MENU'}))
 expect(onMenu).toHaveBeenCalledOnce()
 expect(registerPlayerInterest).not.toHaveBeenCalled()
})
it('lets a player review and copy feedback without claiming it was sent',async()=>{
 const writeText=vi.fn().mockResolvedValue(undefined)
 vi.stubGlobal('navigator',{...navigator,clipboard:{writeText}})
 render(<SoftLaunchComplete onReturn={()=>{}}/>)
 fireEvent.click(screen.getByRole('button',{name:'SEND FEEDBACK'}))
 fireEvent.change(screen.getByLabelText('Description'),{target:{value:'The controls are clear.'}})
 fireEvent.click(screen.getByRole('button',{name:'COPY FEEDBACK'}))
 await screen.findByText('Feedback copied. It has not been sent.')
 expect(writeText).toHaveBeenCalledWith('GREYHAVEN feedback · Gameplay\nThe controls are clear.')
 vi.unstubAllGlobals()
})
