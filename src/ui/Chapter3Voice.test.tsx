import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { Chapter3CallRecord } from '../game/chapter3'
import { Chapter3Voice } from './Chapter3Voice'

afterEach(()=>{cleanup();vi.restoreAllMocks()})
function Call(){
 const [record,setRecord]=useState<Chapter3CallRecord>()
 return <Chapter3Voice who="sophie" record={record} onCall={(_,response)=>{if(response!=='ended')setRecord(current=>current??{outcome:response,at:1})}}/>
}
it('keeps a missed call replayable and supports answering and ending it',()=>{
 vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
 render(<Call/>)
 fireEvent.click(screen.getByRole('button',{name:'Open call'}))
 fireEvent.click(screen.getByRole('button',{name:'Decline'}))
 expect(screen.getByText(/Declined call/)).toBeTruthy()
 expect(screen.getByLabelText('Sophie Mercer recording')).toBeTruthy()
 expect(screen.getByText('View transcript')).toBeTruthy()
 cleanup()
 render(<Call/>)
 fireEvent.click(screen.getByRole('button',{name:'Open call'}))
 fireEvent.click(screen.getByRole('button',{name:'Answer'}))
 expect(screen.getByRole('button',{name:'End call'})).toBeTruthy()
 fireEvent.click(screen.getByRole('button',{name:'End call'}))
 expect(screen.getByText('CALL ENDED')).toBeTruthy()
})
it('offers a transcript when an audio file fails',()=>{
 vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
 render(<Chapter3Voice who="daniel"/>)
 fireEvent.error(screen.getByLabelText('Daniel Mercer recording'))
 expect(screen.getByRole('alert').textContent).toContain('transcript')
})
it('pauses another voice recording when playback changes',()=>{
 vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue()
 const pause=vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
 render(<><Chapter3Voice who="eli"/><Chapter3Voice who="daniel"/></>)
 const eli=screen.getByLabelText('Eli Ward recording') as HTMLAudioElement
 const daniel=screen.getByLabelText('Daniel Mercer recording') as HTMLAudioElement
 fireEvent.play(daniel)
 expect(pause.mock.instances).toContain(eli)
})
