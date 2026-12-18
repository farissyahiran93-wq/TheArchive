/** Admin-only aggregate counts. The browser never receives privileged credentials. */
export function createAdminOverview({ projectUrl, publicKey, serviceKey, fetcher = fetch }) {
 const root = new URL(projectUrl)
 if (root.protocol !== 'https:' || root.username || root.password || root.search || root.hash || !publicKey || !serviceKey) throw new Error('Invalid configuration')
 const request=(url,options)=>fetcher(url,{...options,cache:'no-store',redirect:'error'})
 const privileged={apikey:serviceKey,authorization:`Bearer ${serviceKey}`}
 return async ({authorization})=>{
  if (!/^Bearer [A-Za-z0-9._-]+$/.test(authorization ?? '')) return {status:401,body:{error:'Authentication required'}}
  try {
   const auth=await request(new URL('/auth/v1/user',root),{headers:{apikey:publicKey,authorization}})
   if(!auth.ok)return {status:401,body:{error:'Invalid session'}}
   const user=await auth.json()
   if(typeof user.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id)||user.is_anonymous!==false)return {status:403,body:{error:'Administrator access required'}}
   let claims
   try { claims=JSON.parse(Buffer.from(authorization.slice(7).split('.')[1],'base64url').toString('utf8')) } catch {return {status:401,body:{error:'Invalid session'}}}
   if(claims.sub!==user.id || claims.aal!=='aal2' || claims.is_anonymous!==false)return {status:403,body:{error:'Administrator MFA required'}}
   const membership=new URL('/rest/v1/admin_users',root)
   membership.search=new URLSearchParams({select:'role',user_id:`eq.${user.id}`,active:'eq.true',limit:'1'}).toString()
   const memberResponse=await request(membership,{headers:privileged})
   if(!memberResponse.ok)return {status:503,body:{error:'Administration unavailable'}}
   const members=await memberResponse.json()
   if(!Array.isArray(members)||members.length!==1||!['ADMIN','SUPER_ADMIN','ANALYST'].includes(members[0].role))return {status:403,body:{error:'Administrator access required'}}
   // A TESTER entitlement must not count as public, even if its player was not
   // marked as a test account. Fail closed if this bounded query is incomplete.
   const testersUrl=new URL('/rest/v1/player_entitlements',root)
   testersUrl.search=new URLSearchParams({select:'player_id',kind:'eq.TESTER',revoked_at:'is.null',limit:'101'}).toString()
   const testerResponse=await request(testersUrl,{headers:privileged})
   if(!testerResponse.ok)throw new Error('Tester list unavailable')
   const testers=await testerResponse.json()
   if(!Array.isArray(testers)||testers.length>100)throw new Error('Tester exclusion unavailable')
   const testerIds=[...new Set(testers.map(item=>item.player_id))]
   if(testerIds.some(id=>typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)))throw new Error('Invalid tester identity')
   const exclusion=testerIds.length ? `not.in.(${testerIds.join(',')})` : undefined
   async function count(path,parameters){
    const url=new URL(`/rest/v1/${path}`,root);url.search=new URLSearchParams(parameters).toString()
    const response=await request(url,{method:'HEAD',headers:{...privileged,Prefer:'count=exact'}})
    if(!response.ok)throw new Error('Count unavailable')
    const match=/\/(\d+)$/.exec(response.headers.get('content-range')??'')
    if(!match)throw new Error('Count unavailable')
    return Number(match[1])
   }
   const linked={'players.is_test_player':'eq.false',...(exclusion?{player_id:exclusion}:{})}
   // chapter_progress has a composite FK to playthroughs, no direct players FK.
   const progress={
    select:'playthrough_id,playthroughs!inner(players!inner(id))',
    'playthroughs.players.is_test_player':'eq.false',chapter_id:'eq.1',
    ...(exclusion?{player_id:exclusion}:{}),
   }
   const now=Date.now(),day=new Date(now-86400000).toISOString(),week=new Date(now-7*86400000).toISOString()
   const [players,playthroughs,dailyActive,weeklyActive,chapterStarts,chapterCompletions,chapter2Interest,fullGameInterest]=await Promise.all([
    count('players',{select:'id',is_test_player:'eq.false',...(exclusion?{id:exclusion}:{})}),
    count('playthroughs',{select:'id,players!inner(id)',...linked}),
    count('players',{select:'id',is_test_player:'eq.false',last_active_at:`gte.${day}`,...(exclusion?{id:exclusion}:{})}),
    count('players',{select:'id',is_test_player:'eq.false',last_active_at:`gte.${week}`,...(exclusion?{id:exclusion}:{})}),
    count('chapter_progress',{...progress,completed_at:'is.null'}),
    count('chapter_progress',{...progress,completed_at:'not.is.null'}),
    count('player_interest',{select:'player_id,players!inner(id)',interest_type:'eq.CHAPTER_2',...linked}),
    count('player_interest',{select:'player_id,players!inner(id)',interest_type:'eq.FULL_GAME',...linked}),
   ])
   return {status:200,body:{players,playthroughs,dailyActive,weeklyActive,chapterStarts:chapterStarts+chapterCompletions,chapterCompletions,completionRate:chapterStarts+chapterCompletions?chapterCompletions/(chapterStarts+chapterCompletions):null,chapter2Interest,fullGameInterest}}
  } catch {return {status:503,body:{error:'Administration unavailable'}}}
 }
}
