# The relay

A small WebSocket server. It lets two or three people stand in VR LAB at the
same time, see each other, and talk. It runs on the Mac Mini at home; the room
itself stays on GitHub Pages where it already is.

It holds the guest list. Nothing else gets in.

```
            your friend's Quest                     your Quest
                    │                                   │
      page from raymalonemac.github.io         same page, same code
                    │                                   │
                    └──────── wss ──┬──── wss ──────────┘
                                    │
                         cloudflared on the Mini
                                    │
                            relay.js  :8787
                         ┌──────────┴──────────┐
                         │  invites.json       │  who may come in
                         └─────────────────────┘

      voice does NOT go through here — it goes Quest to Quest directly
```

---

## What it needs

Node 18 or newer, and one package. Nothing else.

```sh
cd ~/vr-lab/server
npm install
```

Check it works before putting it on the internet:

```sh
npm test
```

That starts a relay on a spare port, sends a good code and a bad one at it,
puts two fake visitors in a room, moves a body, hands a late arrival the room
as it stands, passes a voice handshake, and floods it to see it cut the
offender off. It should end `PASS 51 assertions`.

---

## Who gets in

Two ways to run this, and the relay will tell you which one it is in.

**The door open.** Anybody who opens the page is in, under whatever name they
type on the way in. No codes, nothing to send anybody.

```sh
node relay.js open on       # anybody with the address
node relay.js open off      # invites only again
node relay.js open          # which is it?
```

A running relay picks this up on the next person through the door — no
restart. What it does not do is weaken anything else: the `Origin` check
still turns away any page that is not the room, the limits still hold, and
`invites.json` is still only read, never shown.

Worth being clear about what open means. The address is in `net.js`, which is
public, so the hostname is not a secret and was never the lock. With the door
open the only thing standing between a stranger and your room is that they
have to be on the room's own page — which an ordinary browser enforces and a
script does not. For a room you want friends to drop into, that is usually
the right trade. For one you want kept, use invites.

**Invites.** Nobody, until you say so. One code each, so you can shut one off
without touching the others.

```sh
node relay.js invite "Dave"      # make Dave a code, print his link
node relay.js list               # who can get in, and when they last did
node relay.js revoke "Dave"      # shut that one off, now
```

A code is 20 characters out of a 32-letter alphabet picked by the system's
cryptographic generator: 100 bits. There is nothing to guess.

The codes live in `server/invites.json`, which is in `.gitignore` and is
written `rw-------`. It never goes near the repo, and the public site has no
idea it exists.

**Send each friend their own link and nothing else.** The link carries the
relay's address and that friend's code:

```
https://raymalonemac.github.io/vr-lab/#join=eyJoIjoi...
```

Their browser reads it once, keeps the code, and wipes it from the address
bar, so it is not sitting in a screenshot or a shared tab. If they forward the
link, whoever they forwarded it to is in under their name — that is what
`revoke` is for.

None of this matters while the door is open: a code is read if one is there,
because it carries the friend's name, but nobody is turned away without one.

Links are easiest kept in a file rather than scrollback. Anything matching
`server/*.log` is already ignored by Git, so `server/invites-to-send.log` is a
safe place to park them — `chmod 600` it and it never goes near the repo.

---

## Putting it on the internet

The Mini must be reachable over **HTTPS**. A headset will not open a plain
WebSocket from an HTTPS page, and the room is served over HTTPS. So: a tunnel,
which also means no port forwarding and nothing of yours exposed but this one
service.

Cloudflare Tunnel, not Tailscale: Tailscale would mean every friend installing
it and being invited onto your tailnet, which on a Quest is a non-starter. A
tunnel gives you one hostname any headset browser can open.

### If you have a domain on Cloudflare

This gives a hostname that does not change, which matters because the hostname
is baked into every invite link you have sent.

```sh
brew install cloudflared
cloudflared tunnel login                    # pick the domain in the browser
cloudflared tunnel create vrlab
cloudflared tunnel route dns vrlab vrlab.yourdomain.com
```

Then `~/.cloudflared/config.yml`:

```yaml
tunnel: vrlab
credentials-file: /Users/mini/.cloudflared/<the-uuid-it-printed>.json
ingress:
  - hostname: vrlab.yourdomain.com
    service: http://127.0.0.1:8787
  - service: http_status:404
```

Try it:

```sh
cloudflared tunnel run vrlab
curl https://vrlab.yourdomain.com/health      # should say: ok 0
```

Tell the relay its own address, so the links it prints are ready to send:

```sh
node relay.js host vrlab.yourdomain.com
```

A named tunnel needs a site added to your Cloudflare account and its
nameservers pointed at Cloudflare — that is Cloudflare's requirement, not
this program's. If you do not have one, use the next section.

### If you do not

```sh
brew install cloudflared
cloudflared tunnel --url http://127.0.0.1:8787
```

It prints a `https://something-random.trycloudflare.com` and works
immediately, with no account and no domain.

The catch: **that hostname changes every time you restart it**, and every
invite link you have already sent points at the old one. So after a restart:

```sh
node relay.js host the-new-one.trycloudflare.com
node relay.js list                 # then re-issue the links
```

Fine for trying this out on a Saturday. Not what you want for something that
is meant to be there whenever a friend fancies a visit — for that, a domain on
Cloudflare is worth the ten pounds a year.

---

## Keeping it running

### The relay

`~/Library/LaunchAgents/com.raymalone.vrlab-relay.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>              <string>com.raymalone.vrlab-relay</string>
  <key>ProgramArguments</key>
  <array>
    <string>/opt/homebrew/bin/node</string>
    <string>/Users/mini/vr-lab/server/relay.js</string>
    <string>serve</string>
  </array>
  <key>WorkingDirectory</key>   <string>/Users/mini/vr-lab/server</string>
  <key>RunAtLoad</key>          <true/>
  <key>KeepAlive</key>          <true/>
  <key>StandardOutPath</key>    <string>/Users/mini/vr-lab/server/relay.log</string>
  <key>StandardErrorPath</key>  <string>/Users/mini/vr-lab/server/relay.log</string>
</dict>
</plist>
```

Check the two paths first — `which node` for the first, and your own home
directory for the rest. Then:

```sh
launchctl load -w ~/Library/LaunchAgents/com.raymalone.vrlab-relay.plist
tail -f ~/vr-lab/server/relay.log
```

Or open **http://localhost:8787/admin** in a browser on the Mini: who is in and where,
recent visits, invites, traffic, the tunnel's health, and the relay and tunnel
logs, refreshed every few seconds. It answers only a browser on the Mini; through
the tunnel the same path says "nothing here".

From anywhere else: **https://raymalone.com/vrstats.html** (a copy of
`server/admin.html` in the raymalone-com repo). It reads the same numbers
through the tunnel, and only with the stats key, which you make on the Mini:

```
node relay.js statskey        # shows the key (makes one the first time)
node relay.js statskey new    # a fresh key; the old one stops working at once
```

The key lives in `server/stats-key.txt` (never committed). Only pages on
raymalone.com may use it, and twenty wrong keys in a minute shut the door
for a minute.

### A text when somebody comes in

A real SMS through **Twilio** (a Canadian number bought there, under a cent a
text), and/or a push through the free **ntfy** app:

```
node relay.js notify sms <Account SID> <Auth Token> <Twilio number> <your cell>
node relay.js notify ntfy <a topic name nobody would guess>
node relay.js notify watch <cell> "Name, Other name"   # a text to somebody else when one of these comes in
node relay.js notify test          # sends one now on everything that is set
node relay.js notify               # where texts go
node relay.js notify off sms       # or: off ntfy, or plain off for all
```

It goes out when they really go in, not when the front page opens.
The text names who came in, on what (a Quest 3, an iPhone…), and who else is
already there: one per visit. A first visit waits for the typed name (up to
20 s, or until they leave). The same person back within ten minutes sends
nothing new. If Twilio refuses a message the reason is in relay.log
(`could not send the SMS`). Settings live in `server/notify.json`, never
committed.

### The tunnel

```sh
sudo cloudflared service install
```

That is necessary and not sufficient, and the gap is quiet. It writes
`/Library/LaunchDaemons/com.cloudflare.cloudflared.plist` and starts it, and
the plist it writes runs the binary with **no arguments at all**:

```xml
<key>ProgramArguments</key>
<array>
  <string>/opt/homebrew/bin/cloudflared</string>
</array>
```

Bare `cloudflared` does not run a tunnel. It reads a config, and if one names
a tunnel it prints ``use `cloudflared tunnel run` to start tunnel vrlab`` and
exits. So the service installs, reports success, shows up in `launchctl`, and
carries no traffic. Nothing in its own log says so, because it never gets far
enough to log anything.

It also runs as **root**, whose home is `/var/root` — so `~/.cloudflared`,
where `cloudflared tunnel login` put everything, is not a place it looks.

Three things fix it. The credentials somewhere root owns:

```sh
sudo mkdir -p /etc/cloudflared
sudo cp ~/.cloudflared/<the-uuid>.json /etc/cloudflared/
sudo chmod 600 /etc/cloudflared/<the-uuid>.json
```

A config beside them, `/etc/cloudflared/config.yml`, pointing `credentials-file`
at that copy rather than at your home directory. Then the plist, rewritten to
say what to run:

```xml
<key>ProgramArguments</key>
<array>
  <string>/opt/homebrew/bin/cloudflared</string>
  <string>--config</string>
  <string>/etc/cloudflared/config.yml</string>
  <string>--no-autoupdate</string>
  <string>tunnel</string>
  <string>run</string>
  <string>vrlab</string>
</array>
<key>RunAtLoad</key>  <true/>
<key>KeepAlive</key>  <true/>
```

`KeepAlive` as a plain `true` rather than the installer's
`SuccessfulExit: false`, so it comes back from any death and not only an
unhappy one. Then:

```sh
sudo launchctl bootout system/com.cloudflare.cloudflared
sudo launchctl bootstrap system /Library/LaunchDaemons/com.cloudflare.cloudflared.plist
```

Check it took, rather than trusting it:

```sh
cloudflared tunnel info vrlab            # a connector, made just now
curl https://vrlab.raymalone.com/health  # ok 0, with nothing running by hand
```

**No automatic login needed.** A LaunchDaemon is not a user agent: it starts
at boot, before anybody signs in, and keeps running when nobody is signed in.
A Mini sitting at a login window still serves the room.

---

## How this Mini is actually set up

The live values, not an example. Everything above is the general recipe; this
is what was built from it on 13 December 2026.

| | |
|---|---|
| Account | `mini` — **not** `ray`. Everything below depends on that. |
| Node | `/opt/homebrew/bin/node` (Homebrew, Apple silicon) |
| Hostname | `vrlab.raymalone.com` |
| Tunnel | named `vrlab`, id `d526a9e0-36b9-4ce0-b4a8-e0a5149bd908` |
| Tunnel config | `/etc/cloudflared/config.yml` — what the daemon reads |
| Credentials | `/etc/cloudflared/d526a9e0-36b9-4ce0-b4a8-e0a5149bd908.json`, `root:wheel 600` |
| Tunnel service | system daemon `com.cloudflare.cloudflared`, runs as root at boot |
| Relay | `127.0.0.1:8787`, user agent `com.raymalone.vrlab-relay` |
| Relay log | `/Users/mini/vr-lab/server/relay.log` |
| Guest list | `/Users/mini/vr-lab/server/invites.json` |
| Tunnel log | `/Library/Logs/com.cloudflare.cloudflared.err.log` |

`~/.cloudflared` still holds the login certificate and a second copy of the
credentials. The daemon does not read either — they are what `cloudflared`
uses when you run it by hand as yourself.

Both halves are under launchd and neither needs anybody logged in. The relay
is a user agent with `KeepAlive`, and killing it has been tried — launchd had
it back before the next request. The tunnel is a system daemon, so its restart
is asserted by its plist rather than demonstrated: killing a root process
needs root, and a reboot is the honest test of both.

**The WebSocket path is `/ws`.** `https://vrlab.raymalone.com/health` answering
`ok 0` only proves ordinary HTTP reaches the relay. A socket opened at `/` is
destroyed without a reply, which Cloudflare reports as a `502` that looks
exactly like a dead origin. Test `wss://vrlab.raymalone.com/ws`.

---

## What it does and does not do

**It relays, and it remembers one thing.** For each room it keeps the last
state the space sent, so somebody arriving late gets the same bassline as
everybody else. That is all it stores. No conversations, no audio, no history,
no accounts.

**Voice is peer to peer.** The relay passes the WebRTC handshake and then has
nothing more to do with it. Two headsets talk straight to each other. One
consequence worth knowing: with both of you behind an awkward sort of home
router (symmetric NAT, which is uncommon but real), the two cannot find each
other and voice will not connect, while bodies and the music still work. The
fix for that is a TURN server, which is not here.

**It only answers the loopback.** `relay.js` binds `127.0.0.1`. Without the
tunnel in front of it, nothing off the Mini can reach it at all.

**It only answers the room.** A WebSocket is exempt from the same-origin rules
that protect ordinary requests, so the relay checks the `Origin` header itself
and accepts only `https://raymalonemac.github.io`. Any other page that learns
your hostname still cannot open a socket.

**It asks who you are, and sometimes that is all.** With the door shut, a
code off the guest list is the only way through. With it open, the `hello`
still has to arrive within six seconds and still has to come from the room's
own page — the relay just stops insisting on a code.

**It hangs up on bad behaviour.** No hello within six seconds, more than 120
messages a second, a payload over 16 KB, or anything that is not JSON, and the
socket is closed. Sixteen people at once, eight in any one room.

---

## When something is wrong

```sh
curl https://vrlab.raymalone.com/health   # ok <n>, where n is who is connected
tail -f ~/vr-lab/server/relay.log
```

The log names everybody who gets in, whose invite they used, and why anybody
was turned away.

| What you see | What it is |
|---|---|
| `turned away a socket … bad code` | an old or revoked link. Issue a new one. |
| `refused an upgrade from origin …` | something other than the room tried to connect. Nothing to do. |
| the page says `reconnecting…` | the relay or the tunnel is down. It retries on its own, backing off to every 30 seconds, and picks up where it left off. |
| bodies move but nobody can be heard | both of you have to press X on the left controller once. If the ring on your left hand is teal, you are live. |
| `EADDRINUSE` | a relay is already running. `launchctl list \| grep vrlab` |
| `502` from the hostname, but `/health` is fine | the wrong path. The relay only upgrades on `/ws`. |

---

## Running it without any of this

On the Mini itself, to see it work before the tunnel exists:

```sh
node relay.js serve --dev                   # --dev also allows localhost pages
node relay.js invite "Me"
cd .. && python3 -m http.server 8777         # serve the room
```

Then open `http://localhost:8777/#join=...`, with the host in the link set to
`127.0.0.1:8787`. On a loopback address the page uses `ws://` instead of
`wss://`, because there is no certificate and none is needed.

## It starts itself again

`relay.js` watches its own files. When new code arrives it checks that it parses and runs, waits for the lab to be
empty (half an hour at most), then stops; launchd's `KeepAlive` starts it again with the new code and the pages
reconnect by themselves. Broken new code is refused and said so in the log. `launchctl kickstart -k
gui/$(id -u)/com.raymalone.vrlab-relay` still works, and is needed once, to bring in this very feature.
