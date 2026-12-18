// Loads glim.wasm and connects it to a "board": an object with the hardware the simulator pretends to have.
// Used as-is by the simulator page.
async function loadGlimFirmware(bytes, board){
  let mem, ex;
  const u8 = () => new Uint8Array(mem.buffer);
  const str = p => { const b = u8(); let e = p; while (b[e]) e++; return new TextDecoder().decode(b.subarray(p, e)); };
  const put = s => { const b = new TextEncoder().encode(String(s) + '\0'); const p = ex.alloc(b.length); u8().set(b, p); return p; };
  const t0 = performance.now();
  const env = {
    millis: () => Math.floor(performance.now() - t0) >>> 0,
    random: n => Math.floor(Math.random() * n),
    epoch: () => board.epoch ? board.epoch() : 0,
    utc_offset: () => -new Date().getTimezoneOffset(),
    online: () => board.online() ? 1 : 0,
    battery: () => board.battery(),
    usb: () => board.usb() ? 1 : 0,
    backlight: v => board.backlight(v),
    led: on => board.led(!!on),
    sound: id => board.sound(id),
    present: (p, w, h) => board.present(new Uint16Array(mem.buffer, p, w * h), w, h),
    ask_chat: (id, a, b) => board.askChat(id, str(a), str(b)),
    ask_see: (id, a, b) => board.askSee(id, str(a), str(b)),
    ask_look: (id, a, b) => (board.askLook ? board.askLook(id, str(a), str(b)) : board.askChat(id, str(a), str(b))),
    camera: () => board.camera(),
    speak: p => board.speak(str(p)),
    save: (nm, p, n) => board.save(str(nm), u8().slice(p, p + n)) ? 1 : 0,
    load: (nm, p, max) => { const d = board.load(str(nm)); if (!d || d.length !== max) return 0; u8().set(d, p); return d.length; },
  };
  const { instance } = await WebAssembly.instantiate(bytes, { env });
  ex = instance.exports; mem = ex.memory; ex._initialize();
  const withStr = (fn, ...ss) => { const ps = ss.map(put); try { return fn(...ps); } finally { ps.forEach(p => ex.release(p)); } };
  return {
    begin: () => ex.begin(), update: ms => ex.update(Math.max(0, Math.round(ms)) >>> 0), render: () => ex.render(),
    press: k => ex.press({a:0, b:1, clap:2, peek:3}[k]),
    heard: t => withStr(p => ex.heard(p), t),
    photo: () => ex.photo(),
    snapshot: (rgb565, w, h) => { const p = ex.alloc(rgb565.length * 2); new Uint16Array(mem.buffer, p, rgb565.length).set(rgb565); ex.snapshot(p, w, h); ex.release(p); },
    reply: (id, t) => withStr(p => ex.reply(id, p), t),
    seen: (id, ok, match, thing, line, people = 0) => withStr((a, b) => ex.seen(id, ok ? 1 : 0, match ? 1 : 0, a, b, people | 0), thing, line),
    setLandscape: on => ex.set_landscape(on ? 1 : 0), setSleep: on => ex.set_sleep(on ? 1 : 0), setSpeed: x => ex.set_speed(x),
    setLook: (f, v) => ex.set_look(f, v), randomLook: () => ex.random_look(), newCharacter: () => ex.new_character(), setPersonality: p => ex.set_personality(p),
    grow: () => ex.bench_grow(), skip: m => ex.bench_skip(m), nextDay: () => ex.bench_next_day(), swap: () => ex.bench_swap(), say: t => withStr(p => ex.bench_say(p), t), listening: on => ex.set_listening(on ? 1 : 0),
    setup: () => ex.bench_setup(), preset: k => ex.bench_preset(k), people: n => ex.bench_people(n), days: n => ex.bench_days(n), reset: () => ex.reset(), saveNow: () => ex.save_now(),
    state: () => JSON.parse(str(ex.state())),
  };
}
if (typeof module !== 'undefined') module.exports = { loadGlimFirmware };
