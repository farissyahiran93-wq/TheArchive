import { describe, expect, it } from 'vitest'
import { finalActs } from '../content/chapter2FinalActs'
import { otherCopy, addedEntry } from '../content/chapter2Recovery'
import { actNextDue, advanceChapter2Finale, audioId, finaleAction, finaleOptions, recordId, revisionId } from './chapter2Finale'
import { advanceChapter2Recovery, chapter2RecoveryAction, discrepancyId, recoveryOptions, recoveryPercent } from './chapter2Recovery'
import { advanceChapter2Warning, chapter2WarningAction } from './chapter2Warning'
import { advanceChapter2Discussion, chapter2DiscussionAction, discussionOptions } from './chapter2Discussion'
import { createMasterCaseFile, selectMasterCaseFile } from './masterCaseFile'
import { masterScene10Action } from './masterScene10'
import { captureSceneEntries, libraryScenesForSave, prepareReplay, snapshotKey } from './sceneLibrary'
import { normalizeSave } from './engine'
import { beginScene01 } from './scene01'
import { newGame, type GameSave } from './types'

const reload = (save:GameSave) => normalizeSave(JSON.parse(JSON.stringify(save)))
function fixture():GameSave {
  const save=beginScene01({...newGame(),masterOpening:true,player:{name:'Alex',pronouns:'they/them'}},1000)
  return {...save,deliveredEvents:[...save.deliveredEvents,'TA-S10-WARNING'],
    masterCaseFile:{...createMasterCaseFile(),positions:{'TA-S10-WARNING-CARD':{x:44,y:61}}},
    masterScene04:{version:1,revision:'v5',opened:false,beat:10,messages:[],status:'accepted',inspected:true,complete:true,preview:false,traceInstalled:true},
    masterScene10:{version:1,phase:'ending',warning:true,beat:0,lines:[],investigationRevision:'public-index',
    query:'GH-DSC-03-A',searched:true,matched:true,metadata:false,limitations:false,compared:false,saved:false},
    prologue:{...save.prologue!,scene01:{...save.prologue!.scene01!,
    groupMembers:{sophie:true,maya:true,ana:true,noah:true,eli:true,lucas:false,daniel:true},
  }}}
}

describe('Scenes 11–20 on the saved canonical route',()=>{
  it.each([0,1,2])('reaches the locked revision on branch %i',branch=>{
    let now=2000
    let save=masterScene10Action(fixture(),{type:'finish'},now)
    expect(save.deliveredEvents).toContain('TA-CH01-COMPLETE')
    save=advanceChapter2Warning(save,now)
    const settleWarning=()=>{
      while(save.chapter2Warning!.queue.length){
        now=save.chapter2Warning!.queue[0].dueAt
        save=advanceChapter2Warning(reload(save),now)
      }
    }
    for(let i=0;i<10;i++){
      settleWarning()
      save=chapter2WarningAction(save,{type:'draft',option:branch},now)
      save=chapter2WarningAction(reload(save),{type:'send'},now)
    }
    settleWarning()
    const ready=fixture().prologue!.scene01!
    save={...save,prologue:{...save.prologue!,scene01:{...save.prologue!.scene01!,invitation:'joined',groupMembers:ready.groupMembers}}}
    save=advanceChapter2Discussion(save,now)
    const settleDiscussion=()=>{
      for(let i=0;i<100;i++){
        const progress=save.chapter2Discussion!
        const due=progress.lucas?.queue[0]?.dueAt??progress.group.queue[0]?.dueAt
        const next=advanceChapter2Discussion(reload(save),due??now)
        if(due===undefined && !!next.chapter2Discussion?.lucas===!!progress.lucas)return
        if(due===undefined && (next.chapter2Discussion?.lucas?.queue.length??0)===0)return
        now=due??now
        save=next
      }
      throw Error('Discussion queue did not settle')
    }
    for(const thread of ['group','lucas'] as const){
      for(let i=0;i<10;i++){
        settleDiscussion()
        if(thread==='lucas'&&i===1)save=chapter2DiscussionAction(save,{thread,type:'open-backup'},now)
        expect(discussionOptions(save,thread)).toHaveLength(3)
        save=chapter2DiscussionAction(save,{thread,type:'draft',option:branch},now)
        save=chapter2DiscussionAction(reload(save),{thread,type:'send'},now)
      }
      settleDiscussion()
    }
    expect(save.deliveredEvents).toContain('TA-S13-COMPLETE')
    const beforeRecovery=reload(save)
    save=captureSceneEntries(beforeRecovery,advanceChapter2Recovery(beforeRecovery,now),now)
    const scene14=libraryScenesForSave(save).find(scene=>scene.number===14)!
    const checkpoint=save.replayEntries?.[snapshotKey(save,scene14)]
    expect(checkpoint).toBeDefined()
    expect(prepareReplay(checkpoint!,now+500000,14).chapter2Recovery?.turn).toBe(0)
    const settleRecovery=()=>{
      for(let i=0;i<100;i++){
        const p=save.chapter2Recovery!
        const due=p.queue[0]?.dueAt??p.readyAt
        if(due===undefined)return
        now=Math.max(now,due)
        save=advanceChapter2Recovery(reload(save),now)
      }
      throw Error('Recovery queue did not settle')
    }
    for(const scene of [14,15]){
      for(let i=0;i<10;i++){
        settleRecovery()
        expect(save.chapter2Recovery?.scene).toBe(scene)
        if(scene===14&&i===1){
          expect(recoveryOptions(save)).toEqual([])
          expect(chapter2RecoveryAction(save,{type:'transfer'})).toBe(save)
          save=chapter2RecoveryAction(save,{type:'open'},now)
          save=chapter2RecoveryAction(reload(save),{type:'transfer'},now)
        }
        if(scene===14&&i===3){
          expect(recoveryOptions(save)).toEqual([])
          for(const option of [0,1,2])save=chapter2RecoveryAction(reload(save),{type:'align',option},now)
          save=chapter2RecoveryAction(reload(save),{type:'compare'},now)
        }
        if(scene===15&&i===1){
          expect(recoveryPercent(save,now)).toBe(20)
          expect(chapter2RecoveryAction(save,{type:'recover'},now)).toBe(save)
          for(const fragment of [1,0,2])save=chapter2RecoveryAction(reload(save),{type:'match',option:fragment},now)
          save=chapter2RecoveryAction(save,{type:'recover'},now)
          settleRecovery()
          expect(recoveryPercent(save,now)).toBe(30)
        }
        expect(recoveryOptions(save)).toHaveLength(3)
        const draft=chapter2RecoveryAction(save,{type:'draft',option:branch},now)
        expect(draft.chapter2Recovery?.lines).toEqual(save.chapter2Recovery?.lines)
        save=chapter2RecoveryAction(reload(draft),{type:'send'},now)
      }
      settleRecovery()
      expect(save.deliveredEvents).toContain(`TA-S${scene}-COMPLETE`)
    }
    expect(save.evidence[discrepancyId]?.verified).toBe(false)
    const settleAct=()=>{
      for(let i=0;i<200;i++){
        const due=actNextDue(save)
        if(!Number.isFinite(due))return
        now=Math.max(now,due)
        save=advanceChapter2Finale(reload(save),now)
      }
      throw Error('Chapter 2 queue did not settle')
    }
    save=advanceChapter2Finale(save,now)
    const order = branch===1 ? ['noah','maya','ana'] as const : ['maya','ana','noah'] as const
    for(const thread of [...order,'eli','introduction','nora','audio','group','final'] as const){
      settleAct()
      if(thread==='nora'){
        expect(save.chapter2Finale?.sessions.nora).toBeUndefined()
        save=finaleAction(save,{type:'introduce'},now)
        settleAct()
      }
      for(let i=0;i<finalActs[thread].turns.length;i++){
        if(thread==='eli'&&i===4){
          expect(finaleOptions(save,thread)).toHaveLength(0)
          for(const index of [2,0,1])save=finaleAction(reload(save),{type:'record-step',index},now)
          save=finaleAction(save,{type:'match-entry'},now)
          expect(save.evidence[recordId]?.verified).toBe(false)
        }
        if(thread==='nora'&&i===3&&branch===0){
          save=finaleAction(save,{type:'toggle-evidence',thread,id:discrepancyId},now)
          expect(save.knowledge.characters.nora).not.toContain(discrepancyId)
          save=finaleAction(reload(save),{type:'share',thread},now)
          expect(save.knowledge.characters.nora).toContain(discrepancyId)
        }
        if(thread==='audio'&&i===2){
          expect(finaleOptions(save,thread)).toHaveLength(0)
          for(const index of [1,2,0])save=finaleAction(reload(save),{type:'audio-align',index},now)
          save=finaleAction(save,{type:'reconstruct-audio'},now)
          settleAct()
          expect(save.evidence[audioId]).toBeUndefined()
          expect(save.chapter2Finale?.audioRead).toBe(false)
          save=finaleAction(save,{type:'seek',seconds:6},now)
          expect(reload(save).chapter2Finale?.audioSeconds).toBe(6)
          save=finaleAction(save,{type:'read-audio'},now)
          expect(save.evidence[audioId]).toBeDefined()
        }
        if(thread==='group'&&i===2&&branch===0){
          save=finaleAction(save,{type:'toggle-evidence',thread,id:audioId},now)
          save=finaleAction(save,{type:'share',thread},now)
        }
        expect(finaleOptions(save,thread)).toHaveLength(3)
        const draft=finaleAction(save,{type:'draft',thread,index:branch},now)
        expect(draft.chapter2Finale?.sessions[thread]?.messages).toEqual(save.chapter2Finale?.sessions[thread]?.messages)
        save=finaleAction(reload(draft),{type:'send',thread},now)
        settleAct()
      }
    }
    expect(save.unlockedEpisodes).not.toContain('chapter3')
    save=finaleAction(reload(save),{type:'discover-revision'},now)
    expect(save.unlockedEpisodes).toContain('chapter3')
    expect(save.player).toEqual({name:'Alex',pronouns:'they/them'})
    expect(save.relationships.ana.affinity).toBe(branch===1?1:0)
    expect(save.relationships.noah.trust).toBe(branch===0?1:0)
    expect(save.relationships.maya.trust).toBe(branch===0?1:0)
    expect(save.evidence[revisionId]?.verified).toBe(false)
    const board=selectMasterCaseFile(save)
    expect(board?.nodes.find(node=>node.id==='TA-S10-WARNING-CARD')?.position).toEqual({x:44,y:61})
    expect(board?.nodes.map(node=>node.id)).toEqual(expect.arrayContaining([discrepancyId,recordId,audioId,revisionId]))
    expect(save.deliveredEvents).toContain('TA-CH02-COMPLETE')
    expect(save.prologue?.scene01?.groupMessages.some(line=>line.sender==='lucas')).toBe(false)
    expect(save.knowledge.characters.lucas).not.toContain(audioId)
    if(branch!==0)expect(save.knowledge.characters.nora).not.toContain(discrepancyId)
  })

  it('has 70 decisions with three responses per decision',()=>{
    const turns=[...otherCopy.turns,...addedEntry.turns,...Object.values(finalActs).map(act=>act.turns).flat()]
    expect(turns).toHaveLength(70)
    expect(turns.every(turn=>turn.options.length===3&&turn.options.every(option=>option.replies.length))).toBe(true)
  })
})
