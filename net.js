/* =========================================================================
   NET — the thread back to the Mac Mini.
   =========================================================================

   The room is served from GitHub Pages, which is public, so this file holds
   the relay's address but never a code. HOME below is where the lab lives;
   anybody who opens the page tries it, and whether they get in is the
   relay's business, not the page's.

   An invite link still works and still wins:

       https://raymalonemac.github.io/vr-lab/#join=<blob>

   The blob is the relay's hostname and that friend's own code. It is read
   once, kept in this browser, and wiped from the address bar, so the code is
   not left sitting in a screenshot or a shared tab. A code carries a name
   with it, which is why a friend's link still greets them properly.

   What goes over the wire:

       pose    head and hands, twenty times a second, and only while there
               is somebody else in the room to see them
       state   the whole of what the app is doing, small enough to send
               because the generators are pure — a seed and a few numbers
               rebuild the same notes on every headset
       act     a thing that happened once and is gone: a key lighting up
       sig     the WebRTC handshake, so two people can hear each other

   Nothing else. No audio passes through the relay; voices go straight from
   one headset to the other.
   ========================================================================= */

/* Where the lab is. Set this to '' and the room goes back to being a place
   you only reach with an invite link. */
const HOME = 'vrlab.raymalone.com';

const KEY = 'vrlab:join';          /* localStorage is shared across the whole
                                      github.io origin, so everything here is
                                      prefixed — /chords/ and /tb303gen/ live
                                      in the same store */
const NAME = 'vrlab:name';

const b64url = {
  dec(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return atob(s);
  },
};

/* ---- the invite -------------------------------------------------------- */

/* Ray's pass (the name Ray needs Ray's code; see index.html) */
const rayPassNow = () => { const p = globalThis.__rayPass; return p && p.exp > Date.now() ? p.t : ''; };

export function readInvite() {
  /* A link beats whatever was here before: the newest one Ray sent wins. */
  const m = /[#&]join=([A-Za-z0-9\-_]+)/.exec(location.hash);
  if (m) {
    try {
      const d = JSON.parse(b64url.dec(m[1]));
      if (d && typeof d.h === 'string' && typeof d.c === 'string') {
        const inv = { host: d.h.replace(/^wss?:\/\//, '').replace(/\/+$/, ''), code: d.c.toUpperCase() };
        localStorage.setItem(KEY, JSON.stringify(inv));
        /* Take it out of the address bar. The code stays in this browser and
           nowhere a screenshot can find it. */
        const clean = location.hash.replace(/[#&]join=[A-Za-z0-9\-_]+/, '').replace(/^#?&/, '#');
        history.replaceState(null, '', location.pathname + location.search + (clean === '#' ? '' : clean));
        return inv;
      }
    } catch {}
  }
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && d.host && d.code) return d;
  } catch {}
  /* No link, no code: the front door. The relay decides whether it opens. */
  return HOME ? { host: HOME, code: '' } : null;
}

export const forgetInvite = () => { try { localStorage.removeItem(KEY); } catch {} };

/* Your name lasts for this visit only. Each time the lab page opens the box
   is empty and you type it again, so the arrival text always names whoever
   is actually there now, not whoever used this browser last. A name an
   older version saved in the browser is thrown away. */
let visitName = '';
try { localStorage.removeItem(NAME); } catch {}
export const myName = () => visitName;
export const setMyName = n => { visitName = String(n || '').slice(0, 18); };

/* ---- the connection ---------------------------------------------------- */

const POSE_MS = 50;          /* twenty a second, the same as the relay fans out */
const RETRY = [1000, 2000, 4000, 8000, 15000, 30000];

export function connect({ invite, name = '', space = 'lab', look = null, on = {} } = {}) {
  const inv = invite || readInvite();
  if (!inv) return null;

  const fire = (k, ...a) => { try { on[k] && on[k](...a); } catch (e) { console.warn('net ' + k, e); } };

  const net = {
    id: null,
    name: name || myName() || '',
    space,
    room: null,              /* the room the relay says you are in */
    peers: new Map(),        /* id -> { id, name, space } */
    lead: null,
    status: 'connecting',
    host: inv.host,
    tries: 0,
    shut: false,
    inside: false,           /* false while only the front page is open: the relay texts Ray once it is true */
    look,
  };

  let ws = null, poseTimer = 0, retryTimer = 0;
  let lastPose = null;

  const setStatus = s => {
    if (net.status === s) return;
    net.status = s;
    fire('status', s, net);
  };

  const out = o => { if (ws && ws.readyState === 1) { try { ws.send(JSON.stringify(o)); } catch {} } };

  function open() {
    if (net.shut) return;
    setStatus(net.tries ? 'reconnecting' : 'connecting');
    /* wss everywhere it matters. The exception is a relay on this very
       machine, which has no certificate and does not need one — that is
       how the thing gets tried without a tunnel in front of it. */
    const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(inv.host);
    try { ws = new WebSocket((local ? 'ws://' : 'wss://') + inv.host + '/ws'); }
    catch (e) { return again(); }

    ws.onopen = () => {
      net.tries = 0;
      out({ t: 'hello', code: inv.code, name: net.name, space: net.space, ray: rayPassNow(), look: net.look || undefined, in: net.inside || undefined });
    };

    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      switch (m.t) {
        case 'welcome':
          net.id = m.id; net.name = m.name; net.phone = !!m.phone; net.folk = [];
          setStatus('in');
          fire('welcome', m); net.me = null; net.accounts = m.phone >= 2; if (cred) out({ t: 'acc', k: 'in', ...cred });   /* the line dropped and came back: still you */
          break;

        case 'denied':
          net.shut = true;
          setStatus('denied');
          fire('denied', m.why || 'not on the list');
          break;

        case 'here':
          net.peers.clear();
          net.lead = m.lead;
          net.room = m.space || null;
          for (const p of m.peers || []) net.peers.set(p.id, p);
          fire('here', m);
          pump();
          break;

        case 'join':
          net.peers.set(m.id, { id: m.id, name: m.name, space: m.space, look: m.look || null, cc: m.cc });
          fire('join', m);
          pump();
          break;

        case 'left':
          net.peers.delete(m.id); if (net.lead === m.id) net.lead = null;   /* the relay names the next one */
          fire('left', m.id);
          pump();
          break;

        case 'renamed': {
          const p = net.peers.get(m.id);
          if (p) p.name = m.name;
          fire('renamed', m);
          break;
        }

        case 'look': {
          const p = net.peers.get(m.id);
          if (p) p.look = m.look;
          fire('look', m);
          break;
        }
        case 'lookSaved': case 'lookLoaded': {
          const w = waiting.get(m.t); waiting.delete(m.t);
          if (w) w(m);
          break;
        }
        case 'lead': net.lead = m.id; fire('lead', m); break;
        case 'poses': fire('poses', m.p); break;
        case 'state': fire('state', m); break;
        case 'act':   fire('act', m); break;
        case 'sig':   fire('sig', m); break;
        case 'full':  fire('full', m.space); break;
        case 'kicked': net.shut = true; try { sessionStorage.setItem('vrlab.kicked', '1'); } catch (_) {} location.href = location.pathname; break;   /* shown the door: back to the front page */
        case 'where': net.where = m.p || []; break;   /* who stands where in town, for the map */
        case 'folk': net.folk = m.p || []; fire('folk', net.folk); break;
        case 'msg': case 'msgOk': case 'msgNo': fire('text', m); break;
        case 'call': fire('call', m); break;
        case 'acc': if (m.k === 'me') net.me = m; if (m.k === 'out' || (m.k === 'no' && m.of === 'in')) { net.me = null; cred = null; }
          if (m.k === 'me' && m.first) { net.name = m.name; setMyName(m.name); if (trying) cred = trying; trying = null; } fire('acc', m); break;
        case 'pong':  break;
      }
    };

    ws.onclose = () => { ws = null; if (!net.shut) again(); };
    ws.onerror = () => { /* onclose does the work */ };
  }

  function again() {
    setStatus('offline');
    clearTimeout(retryTimer);
    const wait = RETRY[Math.min(net.tries++, RETRY.length - 1)];
    retryTimer = setTimeout(open, wait);
  }

  /* Bodies only move for somebody. On your own, the socket stays quiet and
     the headset keeps its battery. */
  function pump() {
    clearInterval(poseTimer);
    poseTimer = 0;
    if (!net.peers.size) return;
    poseTimer = setInterval(() => { if (lastPose) out(lastPose); }, POSE_MS);
  }

  /* my avatar: sent now, and again with every hello */
  /* the secret code: save my avatar on the Mac mini, or bring one back */
  const waiting = new Map();
  const ask = (t, o, back) => new Promise(res => {
    if (!ws || ws.readyState !== 1) return res({ ok: false, why: 'Pas de connexion au Mac mini.' });
    const prev = waiting.get(back); if (prev) prev({ ok: false, why: 'annulé' });
    waiting.set(back, res); out({ t, ...o });
    setTimeout(() => { if (waiting.get(back) === res) { waiting.delete(back); res({ ok: false, why: 'Le Mac mini ne répond pas.' }); } }, 8000);
  });
  net.saveLook = (look, code) => ask('lookSave', { look, code }, 'lookSaved');
  net.loadLook = code => ask('lookLoad', { code }, 'lookLoaded');
  net.setLook = L => { net.look = L; out({ t: 'look', look: L }); };
  net.pose = (h, l, r, tk) => { lastPose = { t: 'pose', h, l, r, tk }; };
  net.goto = s => { if (s !== net.space) { net.space = s; out({ t: 'space', space: s }); } };
  net.enter = () => { if (net.inside) return; net.inside = true; out({ t: 'in' }); };   /* really in, not just on the front page */
  net.state = (k, v) => out({ t: 'state', k, v });
  net.act = (a, v) => out({ t: 'act', a, v });
  net.sig = (to, d) => out({ t: 'sig', to, d });
  /* the phone: a few words to one person, a call, and who you would rather not hear from */
  net.askWhere = () => out({ t: 'where' });
  net.text = (to, text, k) => out({ t: 'msg', to, text, k });
  /* a name and a picture: kept in this page's memory for the visit, never written down on the device */
  let cred = globalThis.__carryCred || null, trying = null;
  net.cred = () => cred;   /* for the page that is about to start again by itself, and only for that */
  net.account = (k, o = {}) => { if (k === 'in' || k === 'new') trying = { name: o.name, pic: o.pic }; if (k === 'pic' && cred) cred = { ...cred, pic: o.pic }; if (k === 'out') cred = null; out({ t: 'acc', k, ...o }); };
  net.call = (to, k, o = {}) => out({ t: 'call', to, k, ...o });
  net.block = (id, on) => out({ t: 'block', id, on: !!on });
  net.rename = n => { net.name = String(n).slice(0, 18); setMyName(net.name); out({ t: 'name', name: net.name, ray: rayPassNow() }); };
  net.close = () => {
    net.shut = true;
    clearInterval(poseTimer); clearTimeout(retryTimer);
    out({ t: 'bye' });
    if (ws) try { ws.close(); } catch {}
    ws = null;
    setStatus('off');
  };
  net.alone = () => net.peers.size === 0;

  open();
  return net;
}
