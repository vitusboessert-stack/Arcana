"""Run after PAGES_BASE_PATH=/ npm run build. Requires Chromium and Python Playwright."""
import functools
import http.server
import json
import shutil
import statistics
import subprocess
import threading

from playwright.sync_api import sync_playwright


class LocalAssets(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


seed = subprocess.check_output(["node", "--import", "tsx", "--input-type=module", "-e", """
import {defaultSave,today,shiftDate} from './src/engine/game.ts';
const s=defaultSave();
Object.assign(s,{name:'Audit',language:'en',onboardingComplete:true,welcomeShown:true,soundEnabled:false,
  campPlanning:{briefingDate:today(),reflectionShownDate:today()},atmosphereMode:'dusk'});
s.habits=Array.from({length:10},(_,i)=>({id:'h'+i,title:'Read '+i,kind:'good',createdDate:shiftDate(today(),-90),
  doneDates:Array.from({length:60},(_,j)=>shiftDate(today(),-j-1)),slips:[],streak:60,rhythm:'daily',
  weekdays:[],timeOfDay:i%2?'morning':'evening'}));
s.todos=Array.from({length:20},(_,i)=>({id:'t'+i,title:'Task '+i,dueDate:today(),priority:'B',done:false,domain:'Knowledge'}));
console.log(JSON.stringify(s));
"""], text=True)

assets = functools.partial(LocalAssets, directory="dist")
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), assets) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: errors.append(request.url))
    page.add_init_script("if (!localStorage.getItem('arcana-v2-save')) localStorage.setItem('arcana-v2-save'," +
                         json.dumps(seed) + ");" + """
      window.intervals=new Set();
      const set=window.setInterval, clear=window.clearInterval;
      window.setInterval=(...args)=>{const id=set(...args);intervals.add(id);return id};
      window.clearInterval=id=>{intervals.delete(id);clear(id)};
    """)
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_function('!!navigator.serviceWorker.controller', timeout=90000)
    page.context.set_offline(True)
    page.reload()
    page.wait_for_timeout(2200)
    cdp = page.context.new_cdp_session(page)
    samples = []
    for batch in range(10):
        samples.extend(page.evaluate("""async()=>{
          const times=[], frame=()=>new Promise(requestAnimationFrame);
          for(let j=0;j<100;j++){
            const name=['Habits','To-Dos','Focus','Camp'][j%4];
            const btn=document.querySelector('.dock-panel [aria-label="'+name+'"]');
            await frame();
            const t=performance.now();
            btn.click();
            await frame();
            if(document.querySelector('.game-shell').dataset.tab!==['habits','todos','focus','camp'][j%4]) throw Error(name);
            times.push(performance.now()-t);
          }
          return times;
        }"""))
        page.wait_for_timeout(400)
        cdp.send('HeapProfiler.collectGarbage')
        heap = cdp.send('Runtime.getHeapUsage')['usedSize'] / 1048576
        print(len(samples), round(heap, 2), cdp.send('Memory.getDOMCounters'),
              'intervals', page.evaluate('intervals.size'), flush=True)
    print('Click to next rAF (ms), median / p95', statistics.median(samples), sorted(samples)[949])
    for name, selector in [('Village','.v-town'), ('Focus','.focus-scene'), ('To-Dos','.todo-row-check'),
                           ('Habits','.habit-workspace'), ('Realm','.game-shell[data-tab=realm]')]:
        page.locator(f'.dock-panel [aria-label="{name}"]').click()
        page.locator(selector).first.wait_for(state='visible')
        page.wait_for_timeout(450)
    assert not errors, errors
    print('Offline navigation OK')
    browser.close()
    server.shutdown()
