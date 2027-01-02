"""Run from repo root after VITE_PROFILE_TASKS=1 PAGES_BASE_PATH=/ npm run build. Requires Python Playwright and Chromium."""
import functools
import http.server
import json
import shutil
import statistics
import subprocess
import threading
import sys

from playwright.sync_api import sync_playwright


class LocalAssets(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


seed = subprocess.check_output(["node", "--import", "tsx", "--input-type=module", "-e", """
import {defaultSave, today, shiftDate} from './src/engine/game.ts';
const s = defaultSave(), date = today();
Object.assign(s, {name:'Audit', language:'en', onboardingComplete:true, welcomeShown:true,
  soundEnabled:false, campPlanning:{briefingDate:date, reflectionShownDate:date}, atmosphereMode:'dusk'});
const dates = Array.from({length:365}, (_,i)=>shiftDate(date,-1-i));
s.habits = Array.from({length:100}, (_,i)=>({
  id:'h'+i,title:'Read '+i,kind:'good',createdDate:dates.at(-1),doneDates:dates,slips:[],
  streak:365,rhythm:'daily',weekdays:[],timeOfDay:'evening'
}));
s.todos = Array.from({length:1000}, (_,i)=>({
  id:'t'+i,title:'Task '+i,dueDate:date,priority:'B',done:i>=20,domain:'Knowledge'
}));
dates.forEach((day,i)=>{
  const entries = Array.from({length:i<135?2:1},()=>({title:'Test',at:Date.parse(day+'T12:00:00')}));
  s.dailyHistory[day]={completedTasks:entries.length, entries};
});
console.log(JSON.stringify(s));
"""], text=True)

# Seed only an ephemeral browser context. Each reload starts from the same profile.
instrument = "if (!localStorage.getItem('arcana-v2-save')) localStorage.setItem('arcana-v2-save'," + json.dumps(seed) + ");" + """
window.readProfile = () => {
  const save = JSON.parse(localStorage.getItem('arcana-v2-save'));
  const patch = JSON.parse(localStorage.getItem('arcana-v2-save-changes'));
  if (patch && patch.id === save._checkpoint) for (const [key,value] of patch.entries) {
    const [name, index] = key.split(':');
    if (name === 'day') continue;
    if (index != null) {
      if (value === null) delete save[name][index];
      else save[name][index] = JSON.parse(value);
    } else save[key] = JSON.parse(value);
  }
  return save;
};
window.writes = [];
const set = Storage.prototype.setItem;
Storage.prototype.setItem = function(key,value) {
  const start = performance.now();
  set.call(this,key,value);
  if (key==='arcana-v2-save' || key==='arcana-v2-save-changes') writes.push(performance.now()-start);
};
"""
measure = """button => new Promise(resolve => {
  performance.clearMarks();
  writes.length = 0;
  const start = performance.now();
  button.click();
  const handler = performance.now()-start;
  if (writes.length !== 1) return resolve(null);
  requestAnimationFrame(()=>{
    const checked = !!button.querySelector('svg');
    requestAnimationFrame(()=>{
      const frame = performance.now()-start;
      resolve(checked ? [handler, frame, writes[0]] : null);
    });
  });
})"""

assets = functools.partial(LocalAssets, directory="dist")
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), assets) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":390, "height":844}, service_workers="block")
    page.add_init_script(instrument)
    page.on("pageerror", lambda error: print("Page error", error))
    if '--stress' in sys.argv:
        page.emulate_media(reduced_motion="reduce")
        cdp = page.context.new_cdp_session(page)

        def memory(n):
            cdp.send('HeapProfiler.collectGarbage')
            heap = cdp.send('Runtime.getHeapUsage')['usedSize'] / 1048576
            print(n, round(heap, 2), cdp.send('Memory.getDOMCounters'), flush=True)

        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.wait_for_timeout(2300)
        page.locator('.dock-panel [aria-label=Habits]').click()
        page.wait_for_timeout(600)
        page.evaluate('document.querySelector(".game-scroll").scrollTop=500')
        for tab in ['To-Dos', 'Habits']:
            page.locator(f'.dock-panel [aria-label="{tab}"]').click()
            page.wait_for_timeout(400)
        assert page.evaluate('document.querySelector(".game-scroll").scrollTop') == 500
        page.evaluate('document.querySelector(".game-scroll").scrollTop=0')
        memory(0)
        for n in range(1, 101):
            page.evaluate("""() => {
                const button = document.querySelector('.habit-check-button:enabled');
                writes.length = 0;
                button.click();
                button.click();
                if (writes.length !== 1) throw Error('Expected exactly one synchronous save');
            }""")
            # Returning DOM handles here would retain detached dialogs in Playwright.
            page.wait_for_function("() => !!document.querySelector('#completion-title')", timeout=6000)
            page.evaluate("""document.querySelector('dialog[open] .completion-toolbar button:last-child').click()""")
            page.wait_for_function("() => !document.querySelector('#completion-title')")
            if n == 100:
                page.wait_for_timeout(400)
                page.evaluate("document.querySelector('dialog[open] .completion-continue')?.click()")
            if n in (1, 10, 25, 50, 75, 100):
                page.wait_for_timeout(400)
                memory(n)
        assert page.evaluate("""readProfile()
            .habits.filter(h => h.doneDates.length === 366).length""") == 100
        page.evaluate("document.querySelector('.dock-panel [aria-label=Focus]').click()")
        page.wait_for_timeout(1700)
        memory('after nav')
        browser.close()
        server.shutdown()
        sys.exit(0)
    for tab, selector in [("Habits", ".habit-task-check"), ("To-Dos", ".todo-row-check")]:
        samples = []
        for _ in range(5):
            if page.url != 'about:blank':
                page.evaluate("localStorage.removeItem('arcana-v2-save')")
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            page.wait_for_timeout(1900)
            page.locator(f'.dock-panel [aria-label="{tab}"]').click()
            page.wait_for_timeout(550)
            snapshot = """() => {
                const s = readProfile();
                return [s.gold, s.xp, s.habitChecks, s.habits.map(h=>h.doneDates.length),
                        s.todos.map(t=>t.done)];
            }"""
            before = page.evaluate(snapshot)
            result = page.locator(selector).first.evaluate(measure)
            assert result, "Missing checkmark or profiling marks. Build with VITE_PROFILE_TASKS=1"
            assert result[2] is not None, "No primary save observed"
            page.locator("dialog.completion-sheet[open]").wait_for(timeout=4000)
            # Concurrent list reconciliation may finish after the visible check.
            phases = page.evaluate("""() => {
                const marks = name => performance.getEntriesByName('task:'+name);
                const between = (a,b) => marks(b).reduce((sum,end,i) =>
                    sum + end.startTime - marks(a)[i].startTime, 0);
                if (!marks('start').length || !marks('listEnd').length) return null;
                return [between('start','draft'), between('draft','reward'),
                    between('reward','persist'), between('listStart','listEnd')];
            }""")
            assert phases, "Build with VITE_PROFILE_TASKS=1"
            samples.append(result + phases)
            if len(samples) == 1:
                page.locator(".completion-toolbar button").first.click()
                page.wait_for_function("() => !document.querySelector('dialog.completion-sheet[open]')")
                page.wait_for_timeout(300)
                assert page.evaluate(snapshot) == before, "Undo did not restore snapshot"
            elif len(samples) == 5:
                saved = page.evaluate(snapshot)
                assert saved != before
                page.reload()
                page.locator(".dock-panel").wait_for()
                assert page.evaluate(snapshot) == saved, "Completion lost on reload"
        print(tab, "median ms (handler, second frame, primary write, draft, action/rewards, persist, list subtree)",
              [round(statistics.median(column), 1) for column in zip(*samples)], flush=True)
    browser.close()
    server.shutdown()
