// Later-chapter evidence is private campaign content.
export const chapter3Evidence:Record<number,readonly [string,string,string][]> = {
  21:[['work','Axiom Recovery','Sophie describes Daniel’s digital records recovery and integrity work and says he worked with Eli.']],
  22:[['work-record','Unexplained revision','Eli recalls conflicting versions and Daniel staying late. The cause of the discrepancy is unknown.']],
  23:[['verification','Axiom verification record','A partial verification record shows that an amendment followed verification. The original and operator are unavailable at this point.']],
  24:[['ana','Ana’s recollection','Ana recalls seeing Daniel by the waterfront in the week before he disappeared.']],
  25:[['june','June Ellis’s statement','Nora identifies June as a witness. The accounts may differ. Daniel asked Nora for independent verification and planned to talk to Hayes.']],
  26:[['inquiry','Unidentified inquiry','Lucas recalls a person asking about Daniel before his disappearance. Lucas cannot identify them confidently.']],
  27:[['backup','A second copy','Daniel spoke about preserving a copy. His friends’ recollections do not establish a voluntary departure.']],
  28:[['revisions','Available record versions','The earliest available version contains a reference absent from the later one. Daniel’s note calls for independent verification.']],
  29:[['police','Police lead','Hayes reports a possible belonging of Daniel’s. The item, its location and its relevance remain unconfirmed.']],
}

export const chapter4Evidence:Record<number,readonly [string,string,string][]> = {
 32:[['axiom','Daniel’s revision checks','Eli recalls Daniel checking discrepancies in historical revisions connected to June. An operator and motive remain unverified.']],
 33:[['public-account','June Ellis · public account','Nora found differences between the earlier record and the public account. The missing context remains unverified.']],
 34:[['ana-account','Ana’s account','Ana describes differences between her recollection and the official account. She is willing to speak with Hayes.']],
 35:[['recovered-references','Recovered references','References link records Daniel was reviewing to the older material. Recovered Audio 003 remains degraded and its speakers unidentified.']],
 36:[['lucas-copy','Lucas’s recollection','Lucas remembers Daniel mentioning another copy and agrees to tell Hayes. The copy’s location is unknown.']],
 37:[['adrian-disclosure','Adrian’s disclosure','Adrian identifies themself as June’s younger sibling and says Daniel contacted them first.']],
 38:[['last-request','Daniel’s last request','A surviving exchange describes Daniel’s request to preserve the material. How the player’s number was originally entered remains unknown.']],
 39:[['linked-records','Linked records','More material supports a link between Daniel’s enquiries and June’s records. It does not authenticate the original or establish who was responsible.']],
 40:[['contact','Unknown Number · contact','The person on the call knew the Blue Boat memory. Hayes is following up urgently. The call’s provenance and Daniel’s location remain unverified.']],
}

export const chapter5Evidence:Record<number,readonly [string,string,string][]> = {
 42:[['planted-entry','The planted number','Earlier and altered exports establish a deliberately inserted, flagged entry. The independent warning card shows Daniel noticed it.']],
 43:[['june-record','June Ellis · the earlier account','The retained documents and Ana’s statement show warnings omitted from the public account.']],
 44:[['number-identification','Communications identification','Hayes links the threatening number to Rowan Bell through corroborating communications records.']],
 45:[['authorization','The authorization trail','The retained records distinguish authorization of the unsafe decision and subsequent concealment. The investigation remains ongoing.']],
 46:[['cctv-identification','Recorded identification','Hayes reviewed an authorized excerpt. Sophie recognized Daniel; the footage presents a specific point in time, not a live feed.']],
 48:[['rescue-confirmed','Daniel found alive','Hayes confirms Daniel was found alive and medically assessed. Both suspects have been detained. Legal proceedings are ongoing.']],
}

export const chapter5CinematicEvidence:typeof chapter5Evidence = {
  ...chapter5Evidence,
  45:[...chapter5Evidence[45],['property','Former records-storage facility','The public inventory and card share GH-DSC-03-A. A retained storage record connects that descriptor to the facility, and separate property records establish Vivian’s association.']],
  46:[],
  47:chapter5Evidence[46],
}
