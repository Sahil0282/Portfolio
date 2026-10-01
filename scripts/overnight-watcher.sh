#!/bin/bash
# Overnight watcher: keeps the task in OVERNIGHT_TASK.md running until 09:00
# local time, restarting a headless Claude session whenever the last one ends.
#
# STATUS: written on 2026-10-02 but never made executable, tested or launched.
# Claude Code's safety classifier stopped the overnight session from running
# it, so starting it is the owner's call. Review it (especially the
# permissions it grants headless sessions) before using it.
#
#   nohup scripts/overnight-watcher.sh >> logs/watcher.out 2>&1 &   start, detached
#   touch STOP_OVERNIGHT                                            stop (checked every minute)
#   scripts/overnight-watcher.sh --self-test                        test the reset-time parser
#   DRY_RUN=1 ONCE=1 scripts/overnight-watcher.sh                   one dry iteration, no session
#
# How it decides
# - Every session writes the time to .overnight/heartbeat at least every 10
#   minutes. If no session of ours is running and the heartbeat is older than
#   30 minutes, the last session has ended: start a fresh headless session.
# - When one of our sessions exits: if its output mentions a usage limit, sleep
#   until 5 minutes after the reset (retry every 20 minutes if the time can't
#   be parsed); otherwise start a new session after 2 minutes.
# - A session that writes no heartbeat for 45 minutes is treated as hung.
# - One watcher (.overnight/watcher.lock) and one session (.overnight/session.lock).
# - Stops at 09:00, or as soon as STOP_OVERNIGHT exists. After 08:45 it starts
#   no new sessions, except one wrap-up session if MORNING_REPORT.md is missing
#   or older than OVERNIGHT_LOG.md.
# - Stops if the same failure repeats 5 times in a row.
# - caffeinate keeps the Mac awake while it runs (on battery macOS may still
#   sleep with the lid closed).
# Every start, exit, sleep, restart and stop is logged to logs/watcher.log.
#
# Written for macOS's bash 3.2: no associative arrays, BSD date/stat.
set -u

ROOT="${ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
STATE="${STATE:-$ROOT/.overnight}"
LOGDIR="${LOGDIR:-$ROOT/logs}"
LOG="$LOGDIR/watcher.log"
HEARTBEAT="$STATE/heartbeat"
WATCHER_LOCK="$STATE/watcher.lock"
SESSION_LOCK="$STATE/session.lock"
STOP_FILE="${STOP_FILE:-$ROOT/STOP_OVERNIGHT}"
CLAUDE_BIN="${CLAUDE_BIN:-/opt/homebrew/bin/claude}"
STOP_AT="${STOP_AT:-0900}"         # HHMM, local time
WRAP_AT="${WRAP_AT:-0845}"
STALE_SECS="${STALE_SECS:-1800}"   # heartbeat older than this = session ended
HUNG_SECS="${HUNG_SECS:-2700}"     # our session silent this long = hung
POLL_SECS="${POLL_SECS:-60}"
RESTART_DELAY="${RESTART_DELAY:-120}"
LIMIT_RETRY="${LIMIT_RETRY:-1200}"
STOP_GRACE="${STOP_GRACE:-600}"    # at 09:00, let a running session finish for up to 10 min
MAX_SAME_FAIL="${MAX_SAME_FAIL:-5}"
DRY_RUN="${DRY_RUN:-0}"
ONCE="${ONCE:-0}"

PROMPT="Continue the overnight task. Read OVERNIGHT_TASK.md and OVERNIGHT_LOG.md first and follow them exactly."
WRAP_PROMPT="$PROMPT It is after 8:45 a.m.: start no new improvements. Finish or revert any half-done change, make sure everything is committed, bring MORNING_REPORT.md fully up to date, stop any servers you started, and exit."

# ── helpers ─────────────────────────────────────────────────────────────────
log() { mkdir -p "$LOGDIR"; printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >> "$LOG"; }
now() { date +%s; }
mtime() { stat -f %m "$1" 2>/dev/null || echo 0; }
hhmm() { date -r "$1" '+%H:%M'; }
alive() { [ -n "${1:-}" ] && kill -0 "$1" 2>/dev/null; }
at_today() { date -j -f '%Y%m%d%H%M%S' "$(date +%Y%m%d)${1}00" +%s; }

# Log a recurring status at most every 30 min (or when it changes), so the
# log records state without a line per minute.
LAST_NOTE=""
LAST_NOTE_AT=0
note() {
  local t; t=$(now)
  if [ "$1" != "$LAST_NOTE" ] || [ $((t - LAST_NOTE_AT)) -ge 1800 ]; then
    log "$1"
    LAST_NOTE="$1"
    LAST_NOTE_AT=$t
  fi
}

# Print the epoch seconds of the usage-limit reset found in a session's
# output, or nothing. Understands "limit reached|<epoch>", "resets 4am",
# "resets at 3:30 pm", "reset at 16:00" and "resets in 2h 15m".
parse_reset() {
  local f="$1" tail_txt e tok h m ap target hrs mins
  tail_txt=$(tail -n 40 "$f" 2>/dev/null)
  e=$(printf '%s\n' "$tail_txt" | grep -oE 'limit reached\|[0-9]{10}' | tail -n 1 | grep -oE '[0-9]{10}')
  if [ -n "$e" ]; then echo "$e"; return; fi
  tok=$(printf '%s\n' "$tail_txt" | grep -oiE 'resets? in +[0-9]+ *h[a-z]*( *[0-9]+ *m)?' | tail -n 1)
  if [ -n "$tok" ]; then
    hrs=$(printf '%s' "$tok" | sed -E 's/.*in +([0-9]+).*/\1/')
    mins=$(printf '%s' "$tok" | sed -nE 's/.*h[a-z]* *([0-9]+) *m.*/\1/p')
    echo $(( $(now) + 10#$hrs * 3600 + 10#${mins:-0} * 60 ))
    return
  fi
  tok=$(printf '%s\n' "$tail_txt" | grep -oiE 'resets?( at)? +[0-9]{1,2}(:[0-9]{2})? *([ap]\.?m\.?)?' | tail -n 1 |
    grep -oiE '[0-9]{1,2}(:[0-9]{2})? *([ap]\.?m\.?)?$')
  [ -z "$tok" ] && return
  h=$(printf '%s' "$tok" | sed -E 's/^([0-9]{1,2}).*/\1/')
  m=$(printf '%s' "$tok" | sed -nE 's/^[0-9]{1,2}:([0-9]{2}).*/\1/p')
  ap=$(printf '%s' "$tok" | tr 'A-Z' 'a-z' | grep -oE '[ap]' | tail -n 1)
  h=$((10#$h))
  m=$((10#${m:-0}))
  [ "$ap" = p ] && [ "$h" -lt 12 ] && h=$((h + 12))
  [ "$ap" = a ] && [ "$h" -eq 12 ] && h=0
  [ "$h" -gt 23 ] && return
  target=$(date -j -f '%Y%m%d%H%M%S' "$(date +%Y%m%d)$(printf '%02d%02d' "$h" "$m")00" +%s)
  [ "$target" -le "$(now)" ] && target=$((target + 86400))
  echo "$target"
}

mentions_limit() {
  tail -n 40 "$1" 2>/dev/null | grep -qiE "usage limit|limit reached|hit your limit|rate limit|limit will reset|resets? (at|in) "
}

# MORNING_REPORT.md counts as up to date if it is newer than the log.
report_fresh() {
  [ -f "$ROOT/MORNING_REPORT.md" ] && [ "$(mtime "$ROOT/MORNING_REPORT.md")" -ge "$(mtime "$ROOT/OVERNIGHT_LOG.md")" ]
}

# ── self-test ───────────────────────────────────────────────────────────────
if [ "${1:-}" = "--self-test" ]; then
  tmp=$(mktemp)
  for s in "Claude AI usage limit reached|1790000000" \
           "5-hour limit reached ∙ resets 4am" \
           "You've hit your limit · resets 3:30pm (Asia/Calcutta)" \
           "Your limit will reset at 16:00." \
           "Usage limit reached; resets in 2h 15m" \
           "Done. Committed cycle 4; all tests pass."; do
    printf '%s\n' "$s" > "$tmp"
    r=$(parse_reset "$tmp")
    if mentions_limit "$tmp"; then lim=yes; else lim=no; fi
    printf '%-58s limit=%-3s reset=%s\n' "$s" "$lim" "${r:+$(date -r "$r" '+%Y-%m-%d %H:%M')}"
  done
  rm -f "$tmp"
  exit 0
fi

# ── state ───────────────────────────────────────────────────────────────────
SESSION_PID=""
SESSION_OUT=""
SESSION_START=0
SESSION_MODE=""
RESUME_AT=0
LAST_EXIT_WAS_OURS=0
FAILS=0
LAST_FAIL=""
WRAPUP_DONE=0
STOP_REASON=""
RESTARTS=0

start_session() {
  local mode="$1" prompt="$PROMPT"
  [ "$mode" = wrapup ] && prompt="$WRAP_PROMPT"
  SESSION_OUT="$LOGDIR/session-$(date +%Y%m%d-%H%M%S).log"
  if [ "$DRY_RUN" = 1 ]; then
    log "DRY RUN: would start a $mode session now: $CLAUDE_BIN -p \"$PROMPT\" --permission-mode acceptEdits (output → $SESSION_OUT)"
    return 1
  fi
  (cd "$ROOT" && exec "$CLAUDE_BIN" -p "$prompt" \
      --permission-mode acceptEdits \
      --allowedTools Bash Edit Write Read Glob Grep WebFetch WebSearch TodoWrite \
      --disallowedTools 'Bash(git push:*)' \
      --output-format text) > "$SESSION_OUT" 2>&1 < /dev/null &
  SESSION_PID=$!
  SESSION_START=$(now)
  SESSION_MODE=$mode
  RESTARTS=$((RESTARTS + 1))
  echo "$SESSION_PID" > "$SESSION_LOCK"
  log "started $mode session #$RESTARTS, pid $SESSION_PID (output: $SESSION_OUT)"
}

finish_session() {
  local code ran sig r
  wait "$SESSION_PID" 2>/dev/null
  code=$?
  ran=$(( $(now) - SESSION_START ))
  rm -f "$SESSION_LOCK"
  log "session pid $SESSION_PID exited with code $code after $((ran / 60)) min"
  LAST_EXIT_WAS_OURS=1
  [ "$SESSION_MODE" = wrapup ] && WRAPUP_DONE=1
  if mentions_limit "$SESSION_OUT"; then
    r=$(parse_reset "$SESSION_OUT")
    if [ -n "$r" ]; then
      RESUME_AT=$((r + 300))
      log "usage limit reached; sleeping until $(hhmm "$RESUME_AT") (5 min after the reset)"
    else
      RESUME_AT=$(( $(now) + LIMIT_RETRY ))
      log "usage limit reached but no reset time found; retrying at $(hhmm "$RESUME_AT")"
    fi
    FAILS=0
    LAST_FAIL=""
  else
    RESUME_AT=$(( $(now) + RESTART_DELAY ))
    sig=""
    if [ "$code" -ne 0 ]; then
      sig="exit $code: $(tail -n 1 "$SESSION_OUT" | cut -c1-140)"
    elif [ "$ran" -lt 90 ]; then
      sig="quick exit: $(tail -n 1 "$SESSION_OUT" | cut -c1-140)"
    fi
    if [ -n "$sig" ]; then
      if [ "$sig" = "$LAST_FAIL" ]; then FAILS=$((FAILS + 1)); else FAILS=1; LAST_FAIL="$sig"; fi
      log "failure ($FAILS in a row): $sig"
      if [ "$FAILS" -ge "$MAX_SAME_FAIL" ]; then
        STOP_REASON="the same failure repeated $FAILS times in a row ($sig)"
      fi
    else
      FAILS=0
      LAST_FAIL=""
    fi
    log "sleeping; next session no earlier than $(date -r "$RESUME_AT" '+%H:%M:%S')"
  fi
  SESSION_PID=""
}

stop_session() {
  local why="$1" grace="$2" waited=0
  alive "$SESSION_PID" || return 0
  log "session pid $SESSION_PID still running at stop ($why); allowing up to $((grace / 60)) min to finish"
  while alive "$SESSION_PID" && [ "$waited" -lt "$grace" ]; do sleep 15; waited=$((waited + 15)); done
  if alive "$SESSION_PID"; then
    log "stopping session pid $SESSION_PID"
    kill -TERM "$SESSION_PID" 2>/dev/null
    sleep 10
    alive "$SESSION_PID" && kill -KILL "$SESSION_PID" 2>/dev/null
  fi
  rm -f "$SESSION_LOCK"
}

cleanup() {
  [ -f "$WATCHER_LOCK" ] && [ "$(cat "$WATCHER_LOCK" 2>/dev/null)" = "$$" ] && rm -f "$WATCHER_LOCK"
  log "watcher pid $$ exited (${STOP_REASON:-no reason recorded}); sessions started: $RESTARTS"
}

# ── main ────────────────────────────────────────────────────────────────────
mkdir -p "$STATE" "$LOGDIR"
if [ -f "$WATCHER_LOCK" ] && alive "$(cat "$WATCHER_LOCK" 2>/dev/null)"; then
  log "another watcher is already running (pid $(cat "$WATCHER_LOCK")); pid $$ exits without doing anything"
  exit 0
fi
echo $$ > "$WATCHER_LOCK"
trap cleanup EXIT
trap 'STOP_REASON="received a stop signal"' TERM INT HUP

STOP_EPOCH=$(at_today "$STOP_AT")
WRAP_EPOCH=$(at_today "$WRAP_AT")
if [ "$(now)" -ge "$STOP_EPOCH" ]; then   # started in the evening: stop tomorrow
  STOP_EPOCH=$((STOP_EPOCH + 86400))
  WRAP_EPOCH=$((WRAP_EPOCH + 86400))
fi
if [ "$DRY_RUN" != 1 ] && command -v caffeinate >/dev/null; then
  caffeinate -i -s -w $$ >/dev/null 2>&1 &
fi
log "watcher started: pid $$, stop at $(date -r "$STOP_EPOCH" '+%a %H:%M'), wrap-up from $(hhmm "$WRAP_EPOCH"), dry_run=$DRY_RUN, claude=$CLAUDE_BIN"

while :; do
  t=$(now)
  [ -n "$STOP_REASON" ] && break
  if [ -f "$STOP_FILE" ]; then STOP_REASON="STOP_OVERNIGHT file found"; break; fi
  if [ "$t" -ge "$STOP_EPOCH" ]; then STOP_REASON="it is 09:00"; break; fi

  # One of ours is running: watch it.
  if [ -n "$SESSION_PID" ]; then
    if alive "$SESSION_PID"; then
      hb_age=$(( t - $(mtime "$HEARTBEAT") ))
      if [ $((t - SESSION_START)) -gt "$HUNG_SECS" ] && [ "$hb_age" -gt "$HUNG_SECS" ]; then
        log "session pid $SESSION_PID has written no heartbeat for $((hb_age / 60)) min; treating it as hung"
        kill -TERM "$SESSION_PID" 2>/dev/null
        sleep 10
        alive "$SESSION_PID" && kill -KILL "$SESSION_PID" 2>/dev/null
      fi
    else
      finish_session
      continue
    fi
    [ "$ONCE" = 1 ] && break
    sleep "$POLL_SECS"
    continue
  fi

  # A session started by an earlier watcher is still alive: never run two.
  if [ -f "$SESSION_LOCK" ]; then
    if alive "$(cat "$SESSION_LOCK" 2>/dev/null)"; then
      note "a session from an earlier watcher (pid $(cat "$SESSION_LOCK")) is still running; waiting"
      [ "$ONCE" = 1 ] && break
      sleep "$POLL_SECS"
      continue
    fi
    rm -f "$SESSION_LOCK"
  fi

  # Backing off after an exit or a usage limit.
  if [ "$t" -lt "$RESUME_AT" ]; then
    [ "$ONCE" = 1 ] && { log "waiting until $(date -r "$RESUME_AT" '+%H:%M:%S') before the next session"; break; }
    sleep "$POLL_SECS"
    continue
  fi

  # Someone (an interactive session) is still writing heartbeats: leave it be.
  hb_age=$(( t - $(mtime "$HEARTBEAT") ))
  if [ "$LAST_EXIT_WAS_OURS" != 1 ] && [ "$hb_age" -lt "$STALE_SECS" ]; then
    note "heartbeat is fresh ($((hb_age / 60)) min old); a session is working, so no restart"
    [ "$ONCE" = 1 ] && break
    sleep "$POLL_SECS"
    continue
  fi

  mode=work
  if [ "$t" -ge "$WRAP_EPOCH" ]; then
    if [ "$WRAPUP_DONE" = 1 ] || report_fresh; then
      note "after $(hhmm "$WRAP_EPOCH"): no new sessions (MORNING_REPORT.md is up to date)"
      [ "$ONCE" = 1 ] && break
      sleep "$POLL_SECS"
      continue
    fi
    mode=wrapup
  fi

  if [ "$LAST_EXIT_WAS_OURS" = 1 ]; then
    log "restarting: the previous session ended"
  else
    log "heartbeat is $((hb_age / 60)) min old (limit $((STALE_SECS / 60))): the session has ended; restarting"
  fi
  LAST_EXIT_WAS_OURS=0
  start_session "$mode" || true
  [ "$ONCE" = 1 ] && break
  sleep "$POLL_SECS"
done

if [ "$ONCE" != 1 ] && [ -n "$STOP_REASON" ]; then
  log "stopping: $STOP_REASON"
  case "$STOP_REASON" in
    "STOP_OVERNIGHT file found"|"received a stop signal") stop_session "$STOP_REASON" 0 ;;
    *) stop_session "$STOP_REASON" "$STOP_GRACE" ;;
  esac
fi
