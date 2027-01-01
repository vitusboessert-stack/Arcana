"""Run from repo root after PAGES_BASE_PATH=/ npm run build. Requires Python Playwright and Chromium."""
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
instrument = "localStorage.setItem('arcana-v2-save'," + json.dumps(seed) + ");" + """
window.writes = [];
const set = Storage.prototype.setItem;
Storage.prototype.setItem = function(key,value) {
  const start = performance.now();
  set.call(this,key,value);
  if (key==='arcana-v2-save') writes.push(performance.now()-start);
};
"""
measure = """button => new Promise(resolve => {
  writes.length = 0;
  const start = performance.now();
  button.click();
  const handler = performance.now()-start;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    resolve([handler, performance.now()-start, writes[0]]);
  }));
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
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            page.wait_for_timeout(1900)
            page.locator(f'.dock-panel [aria-label="{tab}"]').click()
            page.wait_for_timeout(550)
            result = page.locator(selector).first.evaluate(measure)
            assert result[2] is not None, "No primary save observed"
            samples.append(result)
        print(tab, "median ms (handler, second frame, primary write)",
              [round(statistics.median(column), 1) for column in zip(*samples)], flush=True)
    browser.close()
    server.shutdown()
