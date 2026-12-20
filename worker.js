importScripts('lib/pyodide.js')
const ready=loadPyodide({indexURL:new URL('lib/',self.location).href}).then(p=>{postMessage('ready');return p})
onmessage=async({data})=>{
 try{
 const p=await ready
 p.globals.set('payload',JSON.stringify(data))
 const answer=p.runPython(`
import ast,json,traceback
def run():
    data=json.loads(payload)
    tree=ast.parse(data['code'])
    if len(data['tests'])>1 and not any(isinstance(n,ast.Name) and n.id=='a' and isinstance(n.ctx,ast.Load) for n in ast.walk(tree)):
        return dict(error='Используй входной список a в решении. На каждом тесте в нём новые данные.')
    for node in ast.walk(tree):
        if isinstance(node,(ast.Import,ast.ImportFrom)) or isinstance(node,ast.Attribute) and node.attr.startswith('_') or isinstance(node,ast.Name) and node.id.startswith('_'):
            return dict(error='Используй встроенные функции Python без импортов и служебных атрибутов.')
    code=compile(tree,'<editor>','exec')
    results=[]
    for a,expected in data['tests']:
        orig=a[:]
        log=[]
        def output(*args,sep=' ',end='\\n'):
            if len(log)<20:log.append((sep.join(map(str,args))+end)[:500])
        env={'a':a,'__builtins__':{k:__builtins_map[k] for k in 'list len sorted sum max min range enumerate reversed abs round int str float bool zip all any map filter tuple isinstance type set dict'.split()}}
        env['print']=output
        try:
            exec(code,env)
            if 'result' not in env: raise ValueError('Запиши ответ в переменную result')
            v=env['result']
            same=(data['check']!='copy' or (a==orig and env['a']==orig and v is not a))
            results.append(dict(ok=type(v)==type(expected) and v==expected and same,actual=repr(v)[:300],log=''.join(log)[:800],same=same))
        except BaseException as e:
            line=traceback.extract_tb(e.__traceback__)[-1].lineno
            results.append(dict(ok=False,error=f'Строка {line} · {type(e).__name__}: {e}'[:300],log=''.join(log)[:800]))
    return dict(results=results)
import builtins
__builtins_map=vars(builtins)
try: response=run()
except SyntaxError as e: response=dict(error=f'Строка {e.lineno} · Проверь синтаксис и отступы: {e.msg}')
json.dumps(response)
`)
 postMessage(JSON.parse(answer))
 }catch(e){postMessage({error:'Не удалось запустить код. Проверь программу и повтори запуск.'})}
}
