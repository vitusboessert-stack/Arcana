"""Run from repo root after VITE_PROFILE_TASKS=1 PAGES_BASE_PATH=/ npm run build. Requires Python Playwright and Chromium."""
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
window.writes = [];
const set = Storage.prototype.setItem;
Storage.prototype.setItem = function(key,value) {
  const start = performance.now();
  set.call(this,key,value);
  if (key==='arcana-v2-save') writes.push(performance.now()-start);
};
"""
measure = """button => new Promise(resolve => {
  performance.clearMarks();
  writes.length = 0;
  const start = performance.now();
  button.click();
  const handler = performance.now()-start;
  requestAnimationFrame(()=>{
    const checked = !!button.querySelector('svg');
    requestAnimationFrame(()=>{
      const frame = performance.now()-start;
      const marks = name => performance.getEntriesByName('task:'+name);
      const between = (a,b) => marks(b).reduce((sum,end,i) =>
        sum + end.startTime - marks(a)[i].startTime, 0);
      if (!checked || !marks('start').length || !marks('listEnd').length) return resolve(null);
      resolve([handler, frame, writes[0], between('start','draft'), between('draft','reward'),
        between('reward','persist'), between('listStart','listEnd')]);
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
                const s = JSON.parse(localStorage.getItem('arcana-v2-save'));
                return [s.gold, s.xp, s.habitChecks, s.habits.map(h=>h.doneDates.length),
                        s.todos.map(t=>t.done)];
            }"""
            before = page.evaluate(snapshot)
            result = page.locator(selector).first.evaluate(measure)
            assert result, "Missing checkmark or profiling marks. Build with VITE_PROFILE_TASKS=1"
            assert result[2] is not None, "No primary save observed"
            samples.append(result)
            page.locator("dialog.completion-sheet[open]").wait_for(timeout=4000)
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
