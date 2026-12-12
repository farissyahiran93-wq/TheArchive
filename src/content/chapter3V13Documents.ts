import { chapter5CinematicEvidence } from './campaignEvidence'

/** Fictional, source-limited summaries, not an authenticated original or full statement. */
export const chapter3V13Documents:Record<string,{title:string;description:string;source:string}>={
 'TA-S23-verification':{title:'Axiom verification record',description:'A partial verification record shows an amendment after verification. The original and the operator are unavailable.',source:'Cipher · material Daniel shared; original unverified.'},
 'TA-S28-revisions':{title:'Previous Revision',description:'The earliest available version of June Ellis’s statement includes a reference to another individual present during the incident; that reference is absent in the later version. The identity, operator and reason remain unknown.',source:'Cipher · earlier available revision; authenticity unverified.'},
 'TA-S35-recovered-references':{title:'References to the older material',description:'References link records Daniel was reviewing to the older material. Audio 003 remains degraded and its speakers unidentified.',source:'Cipher · material Daniel shared; source and context remain unverified.'},
 'TA-S39-linked-records':{title:'Linked records',description:'More material supports a link between Daniel’s enquiries and June’s records. It does not authenticate the original or establish who was responsible.',source:'Cipher · material Daniel shared; original unverified.'},
}

export const chapter5V13Deliveries: Record<string,string> = {
 'TA-S42-C3-REPLY-3':'TA-S42-planted-entry',
 'TA-S43-OPEN-2':'TA-S43-june-record',
 'TA-S44-C3-REPLY-1':'TA-S44-number-identification',
 'TA-S45-C1-REPLY-2':'TA-S45-authorization',
 'TA-S45-C4-NEXT-2':'TA-S45-property',
 'TA-S47-C2-REPLY-2':'TA-S47-cctv-identification',
 'TA-S48-C6-REPLY-3':'TA-S48-rescue-confirmed',
}

for(const [scene,entries] of Object.entries(chapter5CinematicEvidence)){
 for(const [key,title,description] of entries){
  chapter3V13Documents['TA-S'+scene+'-'+key]={title,description,source:'Investigation record · as described in the conversation.'}
 }
}
