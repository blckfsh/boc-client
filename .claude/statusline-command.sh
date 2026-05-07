#!/usr/bin/env bash
# Claude Code statusLine command
# Displays: model name | context bar | token count | time | cpu | mem | bat

input=$(cat)

# --- Model ---
model=$(echo "$input" | jq -r '.model.display_name // .model.id // "Claude"')

# --- Context window ---
used_pct=$(echo "$input" | jq -r '.context_window.used_percentage // empty')
if [ -n "$used_pct" ]; then
  # Build a 10-char bar: filled blocks vs dots
  filled=$(echo "$used_pct" | awk '{printf "%d", int($1/10+0.5)}')
  bar=""
  for i in $(seq 1 10); do
    if [ "$i" -le "$filled" ]; then
      bar="${bar}█"
    else
      bar="${bar}░"
    fi
  done
  ctx_str="[${bar} $(printf '%.0f' "$used_pct")%]"
else
  ctx_str=""
fi

# --- Token count (total input tokens, human-readable) ---
total_tok=$(echo "$input" | jq -r '.context_window.current_usage.input_tokens // empty')
if [ -n "$total_tok" ] && [ "$total_tok" != "null" ]; then
  tok_human=$(echo "$total_tok" | awk '{
    if ($1 >= 1000000) printf "%.1fM tok", $1/1000000
    else if ($1 >= 1000) printf "%.1fk tok", $1/1000
    else printf "%d tok", $1
  }')
else
  tok_human=""
fi

# --- Time ---
time_str=$(date +%H:%M:%S)

# --- CPU usage (Linux: read /proc/stat) ---
cpu_str=""
if [ -f /proc/stat ]; then
  read -r cpu user nice system idle iowait irq softirq steal _ < /proc/stat
  total1=$((user + nice + system + idle + iowait + irq + softirq + steal))
  idle1=$idle
  sleep 0.2
  read -r cpu user nice system idle iowait irq softirq steal _ < /proc/stat
  total2=$((user + nice + system + idle + iowait + irq + softirq + steal))
  idle2=$idle
  dtotal=$((total2 - total1))
  didle=$((idle2 - idle1))
  if [ "$dtotal" -gt 0 ]; then
    cpu_pct=$(awk "BEGIN {printf \"%.0f\", (1 - $didle/$dtotal)*100}")
    cpu_str="cpu:${cpu_pct}%"
  fi
fi

# --- Memory usage (Linux: /proc/meminfo) ---
mem_str=""
if [ -f /proc/meminfo ]; then
  mem_total=$(awk '/^MemTotal:/{print $2}' /proc/meminfo)
  mem_avail=$(awk '/^MemAvailable:/{print $2}' /proc/meminfo)
  if [ -n "$mem_total" ] && [ -n "$mem_avail" ]; then
    mem_used=$(( (mem_total - mem_avail) / 1024 ))  # MB
    mem_human=$(awk "BEGIN {
      v=$mem_used
      if (v >= 1024) printf \"%.1fG\", v/1024
      else printf \"%dM\", v
    }")
    mem_str="mem:${mem_human}"
  fi
fi

# --- Battery ---
bat_str=""
bat_path=""
for p in /sys/class/power_supply/BAT0 /sys/class/power_supply/BAT1 /sys/class/power_supply/battery; do
  if [ -f "${p}/capacity" ]; then
    bat_path="$p"
    break
  fi
done
if [ -n "$bat_path" ]; then
  bat_cap=$(cat "${bat_path}/capacity" 2>/dev/null)
  bat_status=$(cat "${bat_path}/status" 2>/dev/null)
  if [ -n "$bat_cap" ]; then
    bat_plus=""
    [ "$bat_status" = "Charging" ] && bat_plus="+"
    bat_str="bat:${bat_cap}${bat_plus}%"
  fi
fi

# --- Assemble the line ---
parts=()
[ -n "$model" ]    && parts+=("$model")
[ -n "$ctx_str" ]  && parts+=("$ctx_str")
[ -n "$tok_human" ] && parts+=("$tok_human")
[ -n "$time_str" ] && parts+=("$time_str")
[ -n "$cpu_str" ]  && parts+=("$cpu_str")
[ -n "$mem_str" ]  && parts+=("$mem_str")
[ -n "$bat_str" ]  && parts+=("$bat_str")

# Join with separator and print (no ANSI colors — terminal uses its own dimming)
(IFS=' | '; printf '%s' "${parts[*]}")
