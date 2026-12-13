# Handoff — the relay, as it stands

Written 13 December 2026, at the end of a session that installed the relay,
fixed two things in the repo, and got a friend-reachable room working on a
temporary tunnel. This is what the next person — or the next Claude session —
needs to know to carry on.

The room is **working right now**. What it is not is permanent.

---

## The machine

The Mini's account is `mini`, not `ray`. Its clone is at `/Users/mini/vr-lab`,
confirmed by running there, not assumed. This matters because launchd does not
expand `~`, so the plist needs absolute paths that are actually right or the
agent fails to start and says nothing useful about why.

`server/README.md` was corrected for this and is accurate as written. Node on
that machine is Homebrew's; check `which node` before trusting the plist's
`/opt/homebrew/bin/node`, since an Intel Mac puts it elsewhere.

The domain is `raymalone.com`, registered with Cloudflare, active until 2028.
It is already a zone in the account, so a named tunnel needs no purchase and
no nameserver change.

---

## What was verified, and how

Not "should work" — actually run and watched.

- `npm test` passes `51 assertions`, both in a Linux container and on the Mini.
  The suite is not mocked: `test-relay.js` stands up a real relay on a spare
  port and drives real sockets through it.
- A live relay was probed directly. A valid code on an allowed origin got in
  and was logged. A bad code got `denied`. A foreign origin was refused with
  403 before the upgrade, as the `Origin` check intends.
- The relay picks up an invite created after it started, with no restart.
- `cloudflared` quick tunnel up, `/health` answering through the public
  hostname — so the Mini is genuinely reachable from outside.
- A Quest opened an invite link and the room's status line appeared. That line
  only renders once the socket is live, so its appearance is the proof that
  headset → Cloudflare → Mini works end to end.

## What has never been tested

- **Two people in the room at once.** Bodies moving, shared bassline, voice.
  Every test so far has been one person.
- **Voice specifically.** Both parties must press X on the left controller
  once; a teal ring on the left hand means live. If both ends are behind
  symmetric NAT the headsets cannot find each other and voice will not
  connect, while bodies and music still work. The fix is a TURN server, which
  does not exist here.
- **Surviving a reboot.** No launch agent is loaded and
  `cloudflared service install` has not been run.

---

## How it is running, and why that is fragile

The relay and the tunnel are both child processes of a Claude Code session on
the Mini. Two consequences, both of which bite silently:

1. Close that terminal and the room goes down.
2. A restarted quick tunnel comes back on a **different** hostname. Every
   invite already sent keeps working as a link and quietly points nowhere.

Re-issuing after a tunnel restart, in this order:

```sh
node relay.js host <the new address>
node relay.js revoke "Dave"
node relay.js invite "Dave"
```

---

## The next job: a permanent tunnel

Move to a named tunnel on `vrlab.raymalone.com`, then make both the relay and
the tunnel survive a reboot. `server/README.md` has the detail; the shape is:

1. `cloudflared tunnel login` — opens a browser, pick `raymalone.com`. A
   person has to do this one; no agent can.
2. `cloudflared tunnel create vrlab`, note the UUID.
3. `cloudflared tunnel route dns vrlab vrlab.raymalone.com`
4. `~/.cloudflared/config.yml` with that UUID and `/Users/mini` paths.
5. Stop the quick tunnel. `cloudflared tunnel run vrlab`, then
   `curl https://vrlab.raymalone.com/health` and expect `ok 0`.
6. `node relay.js host vrlab.raymalone.com`
7. Revoke every existing invite and issue fresh ones. The old
   `trycloudflare` links are dead, and one code was exposed in a screenshot
   during this session and must not be left live.
8. Load the launch agent, run `sudo cloudflared service install`.
9. Prove it: `/health` still answers with nothing running by hand.

Then one manual step no session can do: `cloudflared service install` creates
a *user* agent, which only runs once somebody is logged in. A Mini that
reboots to a login window leaves the room down. Set **System Settings → Users
& Groups → Automatic login** to the `mini` account.

---

## Things that cost time, so they are written down

**The invite is a URL, not something in the room.** Nothing inside VR LAB,
Bassline or Synapse offers an invitation, and looking for one is a dead end.
Entry is by opening a link carrying `#join=`, which holds the relay's address
and that person's code. Visiting the site any other way gives a room running
on its own, with no connection to the Mini.

**And the page says nothing when there is no invite.** `gateWho()` in
`index.html` returns early when the connection is not live, hiding the status
element rather than showing an error — so an uninvited visit looks entirely
normal. The one diagnostic is that line on the entry screen: *"Nobody in the
lab just now"*, or the names of whoever is there. No line means no invite
loaded. Nothing else will tell you.

**Serve without `--dev` once it is public.** `--dev` loosens the origin check
to allow localhost pages. It is for working on the Mini before the tunnel
exists, not for a relay the internet can reach.

**A new hostname can take a few minutes.** During this session a provider had
cached a "not found" for a fresh tunnel address; it cleared on its own. If a
headset cannot connect right after a tunnel restart, wait before changing
anything.

**Links are per-person and forwardable.** Whoever opens a forwarded link is in
under that name. That is what `revoke` is for. Send each friend their own and
nothing else, and keep codes out of screenshots — the page wipes the code from
the address bar on arrival for exactly this reason.

---

## Changes made to the repo this session

Both merged to `main` in pull request #1.

- `server/README.md`: the plist and tunnel config carried `/Users/ray`. Five
  lines, now `/Users/mini`.
- `ws` 8.18.0 → 8.23.2, covering three advisories: uninitialized memory
  disclosure, and memory exhaustion from tiny fragments and from unbounded
  automatic pong responses. The fix was outside the pinned range, so the pin
  moved. `package.json` and `package-lock.json` committed together, tests
  passing on the new version.

Nothing else in the room's code was touched.
