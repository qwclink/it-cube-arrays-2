const $=s=>document.querySelector(s),root=$('#root'),nav=$('#nav'),modal=$('#modal')
const icons={book:'M12 5Q6 2 2 5V20Q6 17 12 20Q18 17 22 20V5Q18 2 12 5V20',arrow:'M3 12H21M14 5L21 12L14 19',lock:'M6 10V7a6 6 0 0 1 12 0V10M4 10H20V21H4ZM12 14V17',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',exit:'M10 3H3V21H10M9 12H22L17 7M22 12L17 17'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(t,f,c='')=>`<button type="button" class="${c}" onclick="${f}">${t}</button>`
const book=()=>btn(icon('book')+' Справочник','guide()','small')
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let user,key,L=0,I=0,editor,busy=false,worker,ready,notice,session=0
const number=2,title='Списки и вычисления'
const lane=()=>user.lessons[L],task=()=>lessons[L][I],current=()=>lane().items[I]
function toast(s){clearTimeout(notice);$('#toast').textContent=s;$('#toast').style.display='block';notice=setTimeout(()=>$('#toast').style.display='none',3600)}
function pop(title,body,actions=''){modal.innerHTML='<div class="row spread"><h2>'+title+'</h2>'+btn('✕','modal.close()','small')+'</div>'+body+'<div class="row" style="margin-top:18px">'+actions+'</div>';if(!modal.open)modal.showModal()}
function guide(){
 let methods=[['a[0] / a[-1]','Первый и последний элементы. Индексы начинаются с 0.'],['a.append(x)','Добавить один элемент в конец'],['a.extend(b)','Добавить все элементы из b'],['a.insert(i, x)','Вставить x перед элементом с индексом i'],['a.remove(x)','Убрать первое вхождение x. Сначала проверь x in a.'],['a.pop(i)','Удалить и вернуть элемент по индексу. Без индекса — последний.'],['a.clear()','Очистить список'],['a.index(x)','Первый индекс x. Если x нет, будет ошибка.'],['a.count(x)','Количество вхождений x'],['len(a)','Количество элементов'],['a.sort()','Отсортировать сам список по возрастанию. Возвращает None.'],['sorted(a)','Вернуть новый отсортированный список'],['a.reverse()','Развернуть список на месте'],['a.copy()','Создать отдельную поверхностную копию'],['sum(a)','Сумма чисел'],['min(a), max(a)','Минимум и максимум в непустом списке']]
 pop('Справочник','<p>Открывай в любой момент. Баллы за это не снимаются.</p><table>'+methods.map(([m,t])=>'<tr><td><code>'+m+'</code></td><td>'+t+'</td></tr>').join('')+'</table><h3>Перебор элементов</h3><pre>for x in a:\n    print(x)</pre>')
}
function login(){
 nav.innerHTML=book()
 root.innerHTML=`<div class="landing appear"><div class="hero"><span class="tag">Занятие 2 · Списки и вычисления</span><h1>Списки в <em>Python</em></h1><p>Пиши код, проверяй решения и собирай награды вместе с Битом.</p><div class="art"><span class="star" style="top:1%;right:19%">✦</span><span class="star" style="bottom:2%;left:18%">✦</span><span class="chip">[1, 2, 3]</span><img src="bot.svg" alt="Робот Бит"><span class="chip b">.append()</span></div><footer><span>${icon('layers')}</span>60 минут <span style="margin-left:auto">${icon('star')}</span>10 заданий + бонус</footer></div>
 <form><h2>Давай знакомиться!</h2><p>Введи свои данные, чтобы начать занятие или продолжить с места остановки.</p>
 <label for="first">Имя</label><input id="first" placeholder="Например, Саша" required maxlength="35" autocomplete="off" pattern=".*\\S.*">
 <label for="last">Фамилия</label><input id="last" placeholder="Например, Иванова" required maxlength="45" autocomplete="off" pattern=".*\\S.*">
 <label for="group">Группа</label><select required id="group"><option value="" disabled selected>Выбери группу</option><option>Python 01</option><option>Python 03</option><option>Python 05</option></select>
 <button class="primary">Начать занятие ${icon('arrow')}</button><small>${icon('lock')}<span>Прогресс сохранится в этом браузере. Переходы с вкладки во время работы учитываются без штрафа.${SHEETS_URL?' При завершении имя, группа, решения и результат отправятся преподавателю.':''}</span></small></form></div>`
 $('form').onsubmit=e=>{
 e.preventDefault();const clean=id=>$(id).value.trim().replace(/\s+/g,' ')
 let first=clean('#first'),last=clean('#last'),group=clean('#group')
 if(!first||!last)return toast('Заполни имя и фамилию')
 key='listlab-v3:'+number+':'+JSON.stringify([group,first,last]).toLowerCase()
 let prev
 try{prev=JSON.parse(localStorage.getItem(key))}catch{}
 user=prev||{first,last,group,active:0,lessons:lessons.map(list=>({switches:0,index:0,items:list.map(t=>{
 let arr=t.options||t.lines,order=arr?shuffle(arr):[]
 if(t.lines&&order.join()==arr.join())order.reverse()
 return {order,choice:'',lines:[],code:t.start??'',points:0,tries:0,hint:false}
 })}))}
 user.lessons.forEach(l=>delete l.sending);session++;L=0;I=lane().index;store();render()
 }
}
function store(){if(user)try{localStorage.setItem(key,JSON.stringify(user))}catch{toast('Браузер блокирует сохранение. Не закрывай вкладку.')}}
function stats(l=lane()){
 const base=l.items.slice(0,10),full=base.filter(a=>a.points===10).length,score=base.reduce((s,a)=>s+Math.max(0,a.points-(a.hint?2:0)),0)
 return {full,score,grade:score>=85?5:score>=70?4:score>=50?3:2,hints:base.filter(a=>a.hint).length}
}
function medals(l=lane()){
 const n=stats(l).full
 return [n&&'Первый шаг',n>=5&&'Экватор',n>=7&&'Жетон',n===10&&'Все десять',l.items[10].points===10&&'Секрет раскрыт'].filter(Boolean)
}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<35;i++){let s=document.createElement('i');s.className='spark';s.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()*.55+'s;background:'+['#8060ff','#b3df40','#ffaf42','#f990ba'][i%4];document.body.append(s);setTimeout(()=>s.remove(),2400)}}
function change(l,i){if(busy)return toast('Дождись проверки');L=l;user.active=L;I=i??lane().index;lane().index=I;store();render();window.scrollTo(0,0)}
function logout(){if(busy)return;document.querySelectorAll('.spark').forEach(e=>e.remove());$('#toast').style.display='none';window.applyImport=null;window.scrollTo(0,0);user=null;session++;worker?.terminate();worker=ready=null;modal.close();login()}
function awards(){pop('Мои награды','<img class="helper" src="bot.svg">'+user.lessons.map((l,i)=>'<h3>Занятие '+number+'</h3>'+(medals(l).map(m=>'<span class="badge">★ '+m+'</span> ').join('')||'Первую награду получишь за верное решение.')).join('')+'<p>За 7 полностью решённых заданий в одном занятии можно получить жетончик у преподавателя.</p>')}
function render(){
 editor=null
 nav.innerHTML=book()+btn(icon('star')+' Награды','awards()','small')+'<span class="user">'+esc(user.first)+'</span>'+btn(icon('exit')+' Выйти','logout()','small ghost')
 const l=lane(),a=current(),t=task(),{score,full}=stats()
 root.innerHTML=`<div class="row spread"><h3 style="margin:0">0${number} · ${title}</h3><div class="row"><b>${score} / 100 баллов</b>${btn('Как получить 5?','rules()','ghost small')}</div></div><div id="body"></div><div class="row spread transfer"><small>Для общего сертификата загрузи JSON первого занятия, если оно проходило на другом компьютере.</small><button class="small" onclick="document.getElementById('restore').click()">Загрузить результат</button><input id="restore" type="file" accept=".json" hidden onchange="restore(this.files[0])"></div>`
 if(l.end)return summary()
 if(firstResult())$('#body').insertAdjacentHTML('beforebegin','<p class="thin">✓ Результат первого занятия учтён для сертификата.</p>')
 let extra=full>=7
 $('#body').innerHTML=`<div class="workspace"><aside class="card side"><div class="box"><div class="row spread"><b>Мой прогресс</b><small>${full} из 10</small></div><progress value="${full}" max="10"></progress></div><div class="list">${lessons[L].map((v,i)=>{
 let b=l.items[i],name=i===10?(extra?'Секретное задание':'Бонус за 7 решений'):v.title
 return btn('<span class="num '+(b.points===10?'done':b.points?'partial':'')+'">'+(b.points===10?'✓':i===10?'★':i+1)+'</span><span class="taskname">'+name+'</span>',i===10&&!extra?'rules()':'change('+L+','+i+')',I===i?'selected':'')
 }).join('')}</div><div class="box">${btn('Завершить занятие','finish()','small pale')}</div></aside><article class="card work appear">
 <div class="row spread"><span class="badge">${t.type}</span><small>${I===10?'Бонус · награда без баллов':'Задание '+(I+1)+' из 10 · '+Math.max(0,a.points-(a.hint?2:0))+' / '+(a.hint?8:10)+' баллов'}</small></div>
 <h2>${t.title}</h2><p>${t.text}</p><div id="answer"></div>
 <div class="help"><img src="bot.svg" alt="Бит"><div>${a.hint?t.hint:a.points===10?'Готово! Можно переходить дальше.':'Я Бит. Если застрянешь, дам подсказку.'}</div>${!a.hint&&a.points!==10?btn(I===10?'Подсказка':'Подсказка −2','hint()','small'):''}</div>
 <div class="actions row"><button id="submit" class="primary" onclick="check(true)">Проверить</button>${t.tests?btn('▷ Запустить','check(false)'):''}<div class="right">${btn(I<9?'Дальше →':I===9&&extra?'К бонусу →':'К итогам',I<9||I===9&&extra?'change(L,I+1)':'finish()','small pale')}</div></div>
 <div id="feedback" aria-live="polite"></div></article></div>`
 const out=$('#answer')
 if(t.options)out.innerHTML=a.order.map((o,i)=>btn('<span class="num">'+'АБВГ'[i]+'</span>'+esc(o),'choose('+i+')','choice '+(a.choice===o?'selected':''))).join('')
 if(t.template){out.innerHTML='<pre>'+esc(t.template)+'</pre><label for="word">Название метода без скобок</label><input id="word" autocomplete="off" value="'+esc(a.choice)+'">';$('#word').oninput=e=>{a.choice=e.target.value;a.message='';$('#feedback').innerHTML='';store()};$('#word').onpaste=noPaste}
 if(t.lines)out.innerHTML='<small>Твой порядок · нажми на строку, чтобы убрать её</small>'+a.lines.map((s,i)=>btn('<code>'+esc(s)+'</code>','removeLine('+i+')','choice selected')).join('')+'<hr style="border:1px dashed #deddef">'+a.order.map((s,i)=>a.lines.includes(s)?'':btn('<code>'+esc(s)+'</code>','choose('+i+')','choice')).join('')
 if(t.tests){
 const [x,y]=t.tests[0]
 out.innerHTML='<pre>a = '+esc(JSON.stringify(x))+'   →   result = '+esc(JSON.stringify(y))+'</pre><p class="thin" style="font-size:14px">Список <code>a</code> уже задан и меняется в тестах. Напиши код ниже, сохрани ответ в <code>result</code>. Ввод с клавиатуры не нужен.</p><div id="cm"></div><small>Запуск показывает пример. Проверка запускает 5 тестов. Пиши код вручную.</small>'
 editor=CodeMirror($('#cm'),{mode:'python',value:a.code,lineNumbers:true,indentUnit:4,lineWrapping:true,extraKeys:{Tab:c=>c.replaceSelection('    ')}})
 editor.on('beforeChange',(c,change)=>{if(['paste','drop'].includes(change.origin)){change.cancel();toast('Набери код самостоятельно')}})
 editor.on('change',c=>{a.code=c.getValue();a.message='';$('#feedback').innerHTML='';store()})
 if(!ready)boot().catch(()=>{})
 }
 if(a.message)feedback(a.message,a.good)
}
function noPaste(e){e.preventDefault();toast('Набери ответ самостоятельно')}
function choose(i){let a=current();if(task().lines)a.lines.push(a.order[i]);else a.choice=a.order[i];a.message='';store();render()}
function removeLine(i){current().lines.splice(i,1);current().message='';store();render()}
function rules(){pop('Как получить 5?','<p>10 заданий по 10 баллов. Попытки бесплатны. Учитывается лучший ответ. В заданиях с Python каждый из пяти тестов даёт 2 балла. В сборке кода учитываются строки на своих местах.</p><p>Подсказка Бита уменьшает баллы за задачу на 2 один раз. Справочник бесплатный.</p><b>5 — от 85 · 4 — от 70 · 3 — от 50 · 2 — до 50</b><p>В зачёт идут решения, которые используют входной список a. Готовое число или список без обращения к a не принимается.</p><p>Реши полностью 7 заданий, чтобы получить жетончик и открыть секретное задание. Подсказки этому не мешают. Бонус даёт награду, без изменения оценки.</p><p>Общий сертификат выдаётся на сайте второго занятия. Сохрани файл решений JSON. Нажатие «Завершить» закрепляет оценку.</p>')}
function hint(){pop('Подсказка Бита',I===10?'Бонусная подсказка бесплатна.':'За это задание снимется 2 балла. Повторное чтение бесплатно.',btn('Показать','takeHint()','primary')+btn('Ещё подумаю','modal.close()'))}
function takeHint(){current().hint=true;modal.close();store();render()}
function boot(){
 worker=new Worker('worker.js')
 const w=worker
 ready=new Promise((resolve,reject)=>{
 const fail=()=>{clearTimeout(timer);if(worker===w){w.terminate();worker=ready=null}reject(Error('Python не загрузился. Повтори запуск. Проверь доступ к сайту и папку lib.'))}
 const timer=setTimeout(fail,60000)
 w.onerror=fail
 w.onmessage=e=>{if(e.data==='ready'){clearTimeout(timer);resolve()}}
 })
 return ready
}
async function run(data){
 await (ready||boot())
 return new Promise((resolve,reject)=>{
 const fail=()=>{clearTimeout(timer);worker.terminate();worker=ready=null;reject(Error('Выполнение остановлено. Проверь, заканчивается ли цикл, и повтори запуск.'))}
 const timer=setTimeout(fail,3500)
 worker.onerror=fail
 worker.onmessage=e=>{clearTimeout(timer);resolve(e.data)}
 worker.postMessage(data)
 })
}
function feedback(s,good){$('#feedback').innerHTML='<div class="feedback '+(good?'success':'')+'">'+esc(s)+'</div>'}
async function check(save){
 if(busy)return
 const l=lane(),a=current(),t=task(),before=stats().full
 let n=0,msg='',answer=a.choice
 if(t.options||t.template){
 if(!answer.trim())return toast('Сначала дай ответ')
 n=(t.options?answer===t.options[0]:t.answers.includes(answer.trim()))?10:0
 msg=n?'Верно!':'Пока неверно. Сверься со справочником и попробуй ещё раз.'
 }else if(t.lines){
 if(a.lines.length!==t.lines.length)return toast('Используй все строки')
 answer=a.lines.join('\n')
 let right=a.lines.filter((s,i)=>s===t.lines[i]).length
 n=Math.round(10*right/t.lines.length)
 msg=right===t.lines.length?'Программа собрана верно!':'На своём месте: '+right+' из '+t.lines.length+'. Проверь порядок действий.'
 }else{
 answer=a.code
 if(!answer.trim())return toast('Напиши решение в редакторе')
 busy=true;editor.setOption('readOnly',true);$('#submit').disabled=true;feedback('Запускаю Python… При первом запуске нужно немного подождать.')
 try{
 let r=await run({check:t.check,code:a.code,tests:save?t.tests:t.tests.slice(0,1)})
 if(r.error)msg=r.error
 else{
 const rows=r.results,idx=rows.findIndex(x=>!x.ok),v=rows[Math.max(idx,0)]
 n=rows.filter(x=>x.ok).length*2
 msg=save?'Пройдено тестов: '+n/2+' из 5. '+(n===10?'Отлично!':''):'Пробный запуск · без изменения баллов'
 if(v.log)msg+='\nВывод: '+v.log
 if(v.error){
 const help={NameError:'Проверь имена переменных. Исходный список называется a.',IndexError:'Индекс выходит за границы. Первый индекс — 0, последний — len(a) - 1.',TypeError:'Проверь типы данных. Некоторые методы меняют список и возвращают None.',AttributeError:'Проверь название метода и тип объекта перед точкой.',ValueError:'Проверь наличие элемента перед вызовом метода.',ZeroDivisionError:'Нельзя делить на ноль.'}
 msg+='\n'+v.error+'\n'+(Object.entries(help).find(([key])=>v.error.includes(key))?.[1]||'')
 }
 else if(v.same===false)msg+='\nИсходный список должен остаться прежним.'
 else if(!save||idx===0)msg+='\nПолучено: '+v.actual+' · Ожидалось: '+JSON.stringify(t.tests[0][1])
 else if(idx>0)msg+='\nНа примере всё верно. Проверь другие длины списков, повторы и крайние значения.'
 }
 }catch(e){feedback(e.message);return}
 finally{busy=false;editor.setOption('readOnly',false);$('#submit').disabled=false}
 if(!save){feedback(msg,n===2);$('#feedback').scrollIntoView({block:'nearest'});return}
 }
 let won=n===10&&a.points!==10
 if(n>=a.points){a.best=answer;a.points=n}
 a.tries++;a.message=msg;a.good=n===10;store();render()
 $('#feedback').scrollIntoView({block:'nearest'})
 if(won){confetti();let full=stats().full
 if(before<7&&full>=7)pop('Жетончик твой!','<img class="helper" src="bot.svg"><p>Верно решено 7 из 10 заданий. Обратись к преподавателю за жетончиком и покажи этот экран. Секретное задание уже открыто!</p>',btn('Продолжить','modal.close()','primary'))
 else toast(I===10?'★ Секрет раскрыт!':full===5?'★ Экватор!':full===10?'★ Все десять!':'Отлично, задание выполнено!')
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&user&&!lane().end){lane().switches++;store()}})
function finish(){
 if(busy)return
 let {score,full,grade}=stats()
 pop('Завершить занятие '+(number)+'?',`<p>Полностью решено ${full} из 10. У тебя ${score} баллов. Оценка — <b>${grade}</b>.</p><p>После подтверждения исправить решения будет нельзя. ${SHEETS_URL?'Отчёт будет отправлен преподавателю.':''}</p>`,btn('Продолжить работу','modal.close()')+btn('Завершить','lockLesson()','primary'))
}
function lockLesson(){
 modal.close();lane().end=new Date().toISOString();lane().id=Date.now().toString(36)+Math.random().toString(36).slice(2);store();render();confetti()
 if(SHEETS_URL)sendReport()
}
function report(){
 let l=lane()
 return {id:l.id,first:user.first,last:user.last,group:user.group,lesson:number,finished:l.end,...stats(),switches:l.switches,items:l.items.map((a,i)=>({title:lessons[L][i].title,answer:a.best??'',draft:a.code||a.choice||a.lines.join('\n'),tries:a.tries,hint:a.hint,passed:a.points===10,points:i===10?0:Math.max(0,a.points-(a.hint?2:0))}))}
}
async function sendReport(){
 const r=report(),l=lane(),token=session
 if(l.sending)return
 l.sending=true
 if($('#status'))$('#status').textContent='Отправляю…'
 try{
 const resp=await fetch(SHEETS_URL,{method:'POST',body:JSON.stringify(r),credentials:'omit',signal:AbortSignal.timeout(25000)})
 const result=await resp.json()
 if(result.id===r.id)l.sent=true
 }catch{}finally{delete l.sending;if(session===token){store();if(l===lane())summary()}}
}
function firstResult(){
 if(user.firstResult)return user.firstResult
 try{
 const other=JSON.parse(localStorage.getItem(key.replace('listlab-v3:2:','listlab-v3:1:')))?.lessons[0]
 if(other?.end)return {score:stats(other).score,end:other.end}
 }catch{}
 return null
}
function certificate(){return '<div class="cert"><img src="bot.svg" width="135" alt=""><h1>Сертификат</h1><p>ListLab · Списки в Python</p><h2>'+esc(user.first+' '+user.last)+'</h2><p>'+esc(user.group)+' · завершены оба занятия</p><b>'+[firstResult().score,stats().score].map((score,i)=>'Занятие '+(i+1)+' — '+score+' из 100').join(' &nbsp; • &nbsp; ')+'</b><p>'+new Date(Math.max(Date.parse(firstResult().end),Date.parse(lane().end))).toLocaleDateString('ru')+'</p></div>'}
function printPage(cert){
 const r=report(),p=document.createElement('div')
 p.className='printonly'
 p.innerHTML=cert?certificate():`<h2>ListLab · Занятие ${r.lesson}</h2><h3>${esc(r.first+' '+r.last+' · '+r.group)}</h3><p>${new Date(r.finished).toLocaleString('ru')} · Оценка ${r.grade} · ${r.score} баллов · Решено ${r.full}/10 · Подсказок ${r.hints} · Уходов со вкладки ${r.switches}</p>`+r.items.map((x,i)=>'<section><b>'+(i===10?'Бонус':i+1)+'. '+esc(x.title)+'</b> · '+(i===10?(x.passed?'пройден':'не пройден'):x.points+' б.')+' · Попыток: '+x.tries+(x.hint?' · Подсказка':'')+'<pre>'+esc(x.answer||'Нет проверенного ответа')+'</pre></section>').join('')
 document.body.append(p);window.print();p.remove()
}
function download(){
 const r=report(),a=document.createElement('a');a.download='ListLab_'+r.last+'_'+r.lesson+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function summary(){
 const l=lane(),r=report(),both=!!firstResult()
 $('#body').innerHTML=`<article class="card summary appear"><span class="badge">Занятие ${number} завершено</span><h2 style="margin-top:16px">${esc(r.first+' '+r.last)}</h2><p>${esc(r.group)} · ${title}</p><div class="grade">Оценка ${r.grade}</div><b>${r.score} из 100 баллов · Решено ${r.full} из 10</b><div class="row">${medals().map(m=>'<span class="badge">★ '+m+'</span>').join('')}</div>
 ${r.full>=7?'<div class="feedback success">Обратись к преподавателю за жетончиком! Покажи этот экран.</div>':''}
 <p style="margin-top:16px">Подсказок: ${r.hints} · Уходов со вкладки: ${r.switches}</p>
 <div class="row">${btn('Отчёт в PDF','printPage(false)','primary')}${btn('Скачать решения','download()')}</div>
 <small>Скачай решения для переноса на другой компьютер. Для PDF выбери «Сохранить как PDF» в окне печати.</small>
 <div id="status" class="row">${!SHEETS_URL?'Покажи результат преподавателю и сохрани отчёт.':l.sent?'Преподаватель получил отчёт ✓':l.sending?'Отправляю…':'Отправка не подтверждена. Сохрани PDF. '+btn('Повторить отправку','sendReport()','small')}</div>
 ${both?certificate()+btn('Сертификат в PDF','printPage(true)','primary'):'<p>Чтобы получить сертификат, нажми «Загрузить результат» ниже и выбери JSON первого занятия.</p>'}</article>`
}
login()
async function restore(file){
 if(!file||busy)return
 try{
 if(file.size>500000)throw Error()
 const r=JSON.parse(await file.text())
 const idx=0,l=lane()
 if(![1,2].includes(r.lesson)||!l||!Array.isArray(r.items)||r.items.length!==11||!Number.isFinite(Date.parse(r.finished))||!/^[a-z0-9]{6,45}$/.test(r.id))throw Error()
 if([r.first,r.last,r.group].join('|').toLowerCase()!==[user.first,user.last,user.group].join('|').toLowerCase())return toast('Имя, фамилия или группа не совпадают')
 if(r.lesson===1){
 if(firstResult())return toast('Первый результат уже есть')
 if(!r.items.every(x=>Number.isInteger(x.points)&&x.points>=0&&x.points<=10&&typeof x.passed==='boolean')||r.items.slice(0,10).reduce((a,x)=>a+x.points,0)!==r.score||r.items.slice(0,10).filter(x=>x.passed).length!==r.full)throw Error()
 user.firstResult={score:r.score,end:new Date(r.finished).toISOString()}
 store();render();toast('Первое занятие учтено для сертификата');return
 }
 if(l.end||l.items.some(x=>x.tries))return toast('У этого занятия уже есть результат или попытки')
 const clone=JSON.parse(JSON.stringify(l))
 clone.items.forEach((v,i)=>{
 let x=r.items[i]
 if(x.title!==lessons[idx][i].title||!Number.isInteger(x.points)||x.points<0||x.points>10||typeof x.answer!=='string')throw Error()
 v.points=x.passed?10:Math.min(9,x.points+(x.hint&&x.points?2:0));v.hint=!!x.hint;v.tries=Number(x.tries)||0;v.best=x.answer;v.code=String(x.draft||'')
 })
 if(stats(clone).score!==r.score||stats(clone).full!==r.full)throw Error()
 clone.end=new Date(r.finished).toISOString();clone.id=String(r.id);clone.switches=Number(r.switches)||0
 pop('Перенести результат?','Занятие '+r.lesson+' · '+r.score+' баллов. Текущий черновик этого занятия заменится итоговым отчётом.',btn('Перенести','modal.close();applyImport()','primary'))
 window.applyImport=()=>{user.lessons[idx]=clone;change(idx,0)}
 }catch{toast('Выбери JSON-файл решений этого тренажёра')}
}
