from pathlib import Path
import sys,subprocess as sp,os,time,secrets,threading,http.server,http.client,json,hashlib,base64,hmac,uuid,shutil
root=Path(__file__).resolve().parents[2]
lab=Path(os.environ['LOCALAPPDATA'])/'TheArchiveRecovery'/'v16-local-qa-24'
d=root/'dist-ssr'/'v16-frozen-c52025f6'
if d.resolve()!=d or not (d/'docs/V16_INVENTORY.json').is_file():raise RuntimeError('Missing isolated V16 working tree')
for f,pin in [(lab/'auth.exe','712F0AA78D47EFBCDD4341ECA5EB848F082D077CBDCBBE2E18892CBA75C936C3'),(lab/'postgrest.exe','F98C15B8C726548179917A5E72D418CF35B0B413E0C3A4348243EFF57C02BCE2'),(d/'docs/V16_INVENTORY.json','7C19ADCC3CB0F8E31D2040ED83A7A6F4526B959C175A04B590CF5287EB02D1DD')]:
 if hashlib.sha256(f.read_bytes()).hexdigest().upper()!=pin:raise RuntimeError('Different tool or snapshot')
for file in Path(__file__).parent.rglob('*.template'):
 if file.read_bytes()!=(d/file.relative_to(Path(__file__).parent).with_suffix('')).read_bytes():raise RuntimeError('Template differs from local isolated checkout')
os.chdir(d)
os.environ['PATH']=str(lab.parent/'tools/pgsql/bin')+os.pathsep+os.environ['PATH']
codes=[]
sys.path.insert(0,str(lab.parent/'lib'))
import psycopg
work=lab/('run-'+uuid.uuid4().hex)
work.mkdir()
bin=lab.parent/'tools/pgsql/bin'
print('local run',work.name,flush=True)
pw=secrets.token_hex(32)
key=secrets.token_hex(36)
host='127.0.0.1'
origin='http://127.0.0.1:57321'
site='http://127.0.0.1:5182'
env={k:v for k,v in os.environ.items() if not k.startswith(('PG','GOTRUE','PGRST','SUPABASE','VITE_','PLAYWRIGHT','DATABASE_URL','V12_LIVE'))}
env.update(PGUSER='postgres',PGPASSWORD=pw,PGHOST=host,PGPORT='57322',PGDATABASE='postgres')
children=[]
def run(*args):
 with (work/'pg.log').open('ab') as log:
  sp.run([bin/(args[0]+'.exe'),*args[1:]],env=env,cwd=work,stdout=log,stderr=log,check=True)
def service(name,exe,cwd,cfg):
 with (work/(name+'.log')).open('wb') as log:
  p=sp.Popen([exe],cwd=cwd,env=env|cfg,stdout=log,stderr=log,creationflags=sp.CREATE_NO_WINDOW)
  children.append(p)
 return p
def wait(p,port,path):
 for i in range(145):
  if p.poll()!=None:break
  try:
   c=http.client.HTTPConnection(host,port,timeout=2); c.request('GET',path)
   if c.getresponse().status==200:return
  except OSError:pass
  time.sleep(.5)
 print('service return',port,p.poll(),flush=True);raise RuntimeError('service unavailable '+str(port))
def enc(b):return base64.urlsafe_b64encode(b).rstrip(b'=')
data=enc(b'{"alg":"HS256","typ":"JWT"}')+b'.'+enc(json.dumps(dict(role='anon',iss='supabase',exp=int(time.time())+7200)).encode())
anon=(data+b'.'+enc(hmac.digest(key.encode(),data,'sha256'))).decode()
class Proxy(http.server.BaseHTTPRequestHandler):
 def log_message(self,*args): pass
 def send(self,status,body=b'',typ='application/json'):
  self.send_response(status)
  self.send_header('Content-Type',typ)
  self.send_header('Access-Control-Allow-Origin',site)
  self.send_header('Access-Control-Allow-Headers','authorization,apikey,content-type,x-client-info,x-supabase-api-version,prefer,accept-profile,content-profile,range,x-upsert,cache-control,pragma')
  self.send_header('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS')
  self.send_header('Content-Length',str(len(body)))
  self.end_headers()
  self.wfile.write(body)
 def do_OPTIONS(self): self.send(204)
 def do_GET(self):
  if self.headers.get('apikey')!=anon or self.headers.get('Origin',site)!=site:return self.send(403)
  auth=self.path.startswith('/auth/v1/')
  if not auth and not self.path.startswith('/rest/v1/rpc/'):return self.send(404)
  path=self.path[8:]
  req=http.client.HTTPConnection(host,57323 if auth else 57324,timeout=35)
  headers={k:v for k,v in self.headers.items() if k.lower() in ['content-type','authorization','x-client-info','prefer','x-supabase-api-version']}
  req.request(self.command,path,self.rfile.read(int(self.headers.get('content-length',0))),headers)
  r=req.getresponse()
  self.send(r.status,r.read(),r.getheader('Content-Type','application/json'))
 do_POST=do_PUT=do_DELETE=do_GET
started=False
try:
 (work/'pw').write_text(pw)
 run('initdb','-D','pg','-A','scram-sha-256','-U','postgres','--pwfile=pw','-E','UTF8','--locale=C')
 run('pg_ctl','-D','pg','-l','server.log','-o','-h 127.0.0.1 -p 57322','start')
 started=True
 db=psycopg.connect(host=host,port=57322,user='postgres',password=pw,dbname='postgres',autocommit=True)
 assert Path(db.execute('show data_directory').fetchone()[0]).resolve()==(work/'pg').resolve()
 db.execute("create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema extensions;create extension pgcrypto schema extensions;create extension \"uuid-ossp\" schema extensions;create schema auth")
 db.execute("create role supabase_auth_admin login password '"+pw+"';alter schema auth owner to supabase_auth_admin;grant usage on schema extensions to supabase_auth_admin;alter role supabase_auth_admin set search_path=auth,extensions")
 db.execute("create role authenticator login noinherit password '"+pw+"';grant anon,authenticated to authenticator")
 print('local cluster started',flush=True)
 auth=service('auth',lab/'auth.exe',lab/'auth-2.200.0',dict(GOTRUE_API_HOST=host,GOTRUE_API_PORT='57323',PORT='57323',API_EXTERNAL_URL=origin+'/auth/v1',GOTRUE_SITE_URL=site,GOTRUE_DB_DRIVER='postgres',DATABASE_URL=f'postgres://supabase_auth_admin:{pw}@127.0.0.1:57322/postgres?sslmode=disable',DB_NAMESPACE='auth',GOTRUE_JWT_SECRET=key,GOTRUE_JWT_EXP='3600',GOTRUE_JWT_AUD='authenticated',GOTRUE_JWT_DEFAULT_GROUP_NAME='authenticated',GOTRUE_EXTERNAL_ANONYMOUS_USERS_ENABLED='true',GOTRUE_RATE_LIMIT_ANONYMOUS_USERS='30'))
 wait(auth,57323,'/health')
 print('Auth healthy',flush=True)
 db.execute("""grant usage on schema auth to authenticated,anon,service_role;
 create or replace function auth.uid() returns uuid stable language sql as $$select (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid$$;
 create or replace function auth.jwt() returns jsonb stable language sql as $$select current_setting('request.jwt.claims',true)::jsonb$$;
 create schema storage;create table storage.buckets(id text primary key,name text,public boolean);
 create table storage.objects(bucket_id text);alter table storage.objects enable row level security;
 insert into storage.buckets select 'chapter-0'||n,'chapter-0'||n,false from generate_series(1,5)n;
 create schema supabase_migrations;create table supabase_migrations.schema_migrations(version text primary key)""")
 versions=['20261208'+str(i).zfill(4) for i in [1,2,3,4,5,6,7,8,20,22,24,26,27,30]]+['202612090001','202612090003','202612090004','202612120001','202612120002','202612160001','202612160002','202612170001','202612170002','202612230001']
 for v in versions:
  sql,=(d/'supabase/migrations').glob(v+'_*.sql')
  db.execute(sql.read_text(encoding='utf-8-sig'))
  db.execute('insert into supabase_migrations.schema_migrations values(%s)',(v,))
 print('24 migrations applied to empty local DB',flush=True)
 rest=service('rest',lab/'postgrest.exe',work,dict(PGRST_DB_URI=f'postgres://authenticator:{pw}@127.0.0.1:57322/postgres?sslmode=disable',PGRST_DB_ANON_ROLE='anon',PGRST_DB_SCHEMAS='public',PGRST_JWT_SECRET=key,PGRST_SERVER_HOST=host,PGRST_SERVER_PORT='57324'))
 wait(rest,57324,'/')
 proxy=http.server.ThreadingHTTPServer((host,57321),Proxy)
 threading.Thread(target=proxy.serve_forever,daemon=True).start()
 print('PostgREST healthy. Loopback only.',flush=True)
 (d/'supabase/.temp').mkdir(exist_ok=True)
 cfg=env|dict(PLAYWRIGHT_PORT='5182',VITE_SUPABASE_URL=origin,VITE_SUPABASE_ANON_KEY=anon,QA_DISPOSABLE_ORIGIN=origin,V12_LIVE_TEST='1',VITE_CLOUD_REGISTRATION_ENABLED='true')
 for mode in ['current','history']:
  cfg['HISTORY_ONLY']='1' if mode=='history' else '0'
  with (work/'play.log').open('ab') as log:
   code=sp.call(['node','node_modules/@playwright/test/cli.js','test','--config','playwright.v16-local.config.ts','--workers=1','--reporter=line','--output=dist-ssr/live-results-'+mode],cwd=d,env=cfg,stdout=log,stderr=log)
  complete=db.execute("select count(*) from game_saves where save_data#>>'{masterScene10,phase}'='complete'").fetchone()[0]
  print('completed remote rows',complete,flush=True)
  if complete!=(1 if mode=='current' else 2):code=1
  codes.append(code)
  print('exit',mode,code,'synthetic counts',[db.execute('select count(*) from '+table).fetchone()[0] for table in ['auth.users','players','game_saves','save_write_receipts']],flush=True)
 proxy.shutdown()
finally:
 for child in children:
  if child.poll() is None: child.terminate();child.wait()
 if started:run('pg_ctl','-D','pg','-m','fast','stop')
 (work/'pw').unlink(missing_ok=True)
 print('stopped',flush=True)
if codes!=[0,0]:sys.exit(1)

