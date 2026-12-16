import React, { useEffect, useRef } from 'react';
import { Code2, Play, Plus, Radar, RotateCcw, Sparkles, Square, Terminal, Trash2 } from 'lucide-react';
import { ScriptCommand, useJetbotStore } from '../store/useJetbotStore';
import { LidarRay } from '../types/jetbot';

const AUTONOMOUS_SAMPLE_CODE = `# Code mẫu: Điều khiển JetBot tự động di chuyển & tránh vật cản
# Nhấn "Chạy code" (hoặc Ctrl + Enter) để robot tự chạy ngoài sân 3D

print("Khoi dong che do tu dong di chuyen JetBot...")
step = 0
while step < 16:
    front = lidar.front()
    left = lidar.left()
    right = lidar.right()
    print("Buoc " + str(step + 1) + " | Truoc:" + str(front) + "m Trai:" + str(left) + "m Phai:" + str(right) + "m")

    if front < 1.45:
        robot.stop()
        if left > right:
            print("Vat can phia truoc -> Tu dong re trai!")
            robot.turn_left(65)
        else:
            print("Vat can phia truoc -> Tu dong re phai!")
            robot.turn_right(65)
    else:
        robot.forward(0.75)
        time.sleep(0.7)

    step = step + 1

robot.stop()
print("Hoan thanh hanh trinh tu dong di chuyen!")`;

const PRESET_SCRIPTS: Array<{ id: string; name: string; code: string }> = [
  {
    id: 'auto_avoid',
    name: 'Tự động di chuyển (Tránh vật cản)',
    code: AUTONOMOUS_SAMPLE_CODE,
  },
  {
    id: 'wall_patrol',
    name: 'Tự động tuần tra & né góc hẹp',
    code: `# Tuần tra liên tục bằng cảm biến 3 hướng RPLIDAR
print("Bat dau tuan tra tu dong...")
for i in range(10):
    f = lidar.front()
    l = lidar.left()
    r = lidar.right()
    if f < 1.35:
        print("Gặp vật cản (" + str(f) + "m) -> Lùi nhẹ & quay đầu")
        robot.backward(0.45)
        time.sleep(0.45)
        if l >= r:
            robot.turn_left(90)
        else:
            robot.turn_right(90)
    elif l < 0.85:
        print("Sat tuong trai -> Lech phai nhe")
        robot.set_motors(0.75, 0.42)
        time.sleep(0.55)
    elif r < 0.85:
        print("Sat tuong phai -> Lech trai nhe")
        robot.set_motors(0.42, 0.75)
        time.sleep(0.55)
    else:
        robot.forward(0.8)
        time.sleep(0.75)

robot.stop()
print("Ket thuc tuan tra an toan!")`,
  },
  {
    id: 'square',
    name: 'Chạy tự động hình vuông',
    code: `# Chương trình tự động chạy theo quỹ đạo hình vuông
print("Khoi dong quy dao hinh vuong...")
for i in range(4):
    dist = lidar.front()
    print("Canh " + str(i + 1) + " - Vat can truoc: " + str(dist) + " m")
    if dist < 1.3:
        print("Phat hien vat can gan! Re tranh...")
        robot.turn_right(90)
    else:
        robot.forward(0.65)
        time.sleep(1.1)
        robot.stop()
        robot.turn_left(90)

robot.stop()
print("Hoan thanh quy dao!")`,
  },
  {
    id: 'curve',
    name: 'Chạy vòng cung 2 bánh (Số 8)',
    code: `# Điều khiển vận tốc riêng từng bánh (Differential Drive)
print("Bat dau chay hinh so 8 mo phong...")
robot.set_motors(0.75, 0.35)
time.sleep(2.2)
robot.set_motors(0.35, 0.75)
time.sleep(2.2)
robot.stop()
print("Da dung dong co an toan.")`,
  },
];

interface ParsedLine {
  lineNum: number;
  indent: number;
  raw: string;
}

function normalizeAngleDeg(deg: number): number {
  return deg > 180 ? deg - 360 : deg;
}

function measureSector(rays: LidarRay[], minDeg: number, maxDeg: number): number {
  if (rays.length === 0) return 5.0;
  let minD = 8.0;
  for (const r of rays) {
    const ang = normalizeAngleDeg(r.angleDeg);
    if (ang >= minDeg && ang <= maxDeg && r.distance < minD) {
      minD = r.distance;
    }
  }
  return Number(minD.toFixed(2));
}

export const CodeLabPanel: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const codeText = useJetbotStore((s) => s.codeText);
  const isCodeRunning = useJetbotStore((s) => s.isCodeRunning);
  const activeCodeLine = useJetbotStore((s) => s.activeCodeLine);
  const consoleLogs = useJetbotStore((s) => s.consoleLogs);
  const lidarRays = useJetbotStore((s) => s.lidarRays);
  const robotPose = useJetbotStore((s) => s.robotPose);

  const setCodeText = useJetbotStore((s) => s.setCodeText);
  const setIsCodeRunning = useJetbotStore((s) => s.setIsCodeRunning);
  const setActiveCodeLine = useJetbotStore((s) => s.setActiveCodeLine);
  const setActiveScriptCmd = useJetbotStore((s) => s.setActiveScriptCmd);
  const addConsoleLog = useJetbotStore((s) => s.addConsoleLog);
  const clearConsoleLogs = useJetbotStore((s) => s.clearConsoleLogs);
  const resetRobotPose = useJetbotStore((s) => s.resetRobotPose);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const cancelTokenRef = useRef(0);
  const cmdIdRef = useRef(1);

  useEffect(() => {
    if (mode !== 'code' && isCodeRunning) {
      cancelTokenRef.current += 1;
      setIsCodeRunning(false);
      setActiveScriptCmd(null);
      setActiveCodeLine(null);
    }
  }, [mode, isCodeRunning, setIsCodeRunning, setActiveScriptCmd, setActiveCodeLine]);

  if (mode !== 'code') return null;

  const liveFront = measureSector(lidarRays, -22, 22);
  const liveLeft = measureSector(lidarRays, 40, 115);
  const liveRight = measureSector(lidarRays, -115, -40);

  const stopExecution = () => {
    cancelTokenRef.current += 1;
    setIsCodeRunning(false);
    setActiveScriptCmd(null);
    setActiveCodeLine(null);
    addConsoleLog('warn', 'Đã dừng chương trình theo lệnh người dùng.');
  };

  const getLidarFront = (): number => measureSector(useJetbotStore.getState().lidarRays, -22, 22);
  const getLidarLeft = (): number => measureSector(useJetbotStore.getState().lidarRays, 40, 115);
  const getLidarRight = (): number => measureSector(useJetbotStore.getState().lidarRays, -115, -40);

  const getLidarMin = (): number => {
    const rays = useJetbotStore.getState().lidarRays;
    if (rays.length === 0) return 5.0;
    let minD = 8.0;
    for (const r of rays) {
      if (r.distance < minD) minD = r.distance;
    }
    return Number(minD.toFixed(2));
  };

  const evalExpr = (expr: string, vars: Record<string, number>): string | number => {
    let clean = expr.trim();
    if (clean === 'lidar.front()') return getLidarFront();
    if (clean === 'lidar.left()') return getLidarLeft();
    if (clean === 'lidar.right()') return getLidarRight();
    if (clean === 'lidar.min()') return getLidarMin();
    if (clean === 'True') return 1;
    if (clean === 'False') return 0;

    // Handle string concatenation with +
    if (clean.includes('+') && (clean.includes('"') || clean.includes("'") || clean.includes('str('))) {
      const parts = clean.split('+').map((p) => p.trim());
      return parts
        .map((p) => {
          if ((p.startsWith('"') && p.endsWith('"')) || (p.startsWith("'") && p.endsWith("'"))) {
            return p.slice(1, -1);
          }
          if (p.startsWith('str(') && p.endsWith(')')) {
            return String(evalExpr(p.slice(4, -1), vars));
          }
          return String(evalExpr(p, vars));
        })
        .join('');
    }

    if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
      return clean.slice(1, -1);
    }

    // Substitute sensor calls inside arithmetic expressions
    clean = clean
      .replace(/\blidar\.front\(\)/g, String(getLidarFront()))
      .replace(/\blidar\.left\(\)/g, String(getLidarLeft()))
      .replace(/\blidar\.right\(\)/g, String(getLidarRight()))
      .replace(/\blidar\.min\(\)/g, String(getLidarMin()));

    // Substitute known variables for simple arithmetic
    for (const [k, v] of Object.entries(vars)) {
      clean = clean.replace(new RegExp(`\\b${k}\\b`, 'g'), String(v));
    }
    if (/^[0-9+\-*/().\s]+$/.test(clean)) {
      try {
        const res = Function(`"use strict"; return (${clean});`)();
        if (typeof res === 'number' && !Number.isNaN(res)) return res;
      } catch {
        // fallback below
      }
    }
    return clean;
  };

  const evalSingleCondition = (cond: string, vars: Record<string, number>): boolean => {
    const trimmed = cond.trim();
    if (trimmed === 'True') return true;
    if (trimmed === 'False') return false;

    const ops = ['<=', '>=', '==', '!=', '<', '>'];
    for (const op of ops) {
      const idx = trimmed.indexOf(op);
      if (idx !== -1) {
        const left = Number(evalExpr(trimmed.slice(0, idx), vars));
        const right = Number(evalExpr(trimmed.slice(idx + op.length), vars));
        if (op === '<') return left < right;
        if (op === '>') return left > right;
        if (op === '<=') return left <= right;
        if (op === '>=') return left >= right;
        if (op === '==') return left === right;
        if (op === '!=') return left !== right;
      }
    }
    return Boolean(evalExpr(trimmed, vars));
  };

  const evalCondition = (cond: string, vars: Record<string, number>): boolean => {
    if (cond.includes(' or ')) {
      return cond.split(' or ').some((part) => evalCondition(part, vars));
    }
    if (cond.includes(' and ')) {
      return cond.split(' and ').every((part) => evalSingleCondition(part, vars));
    }
    return evalSingleCondition(cond, vars);
  };

  const sleepMs = (ms: number, token: number) =>
    new Promise<boolean>((resolve) => {
      const start = performance.now();
      const check = () => {
        if (cancelTokenRef.current !== token) {
          resolve(false);
          return;
        }
        if (performance.now() - start >= ms) {
          resolve(true);
          return;
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });

  const executeBlock = async (
    lines: ParsedLine[],
    vars: Record<string, number>,
    token: number
  ): Promise<boolean> => {
    let i = 0;
    while (i < lines.length) {
      if (cancelTokenRef.current !== token) return false;
      const cur = lines[i];
      const stmt = cur.raw.trim();
      setActiveCodeLine(cur.lineNum);

      // for var in range(n):
      const forMatch = stmt.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\((.+)\)\s*:$/);
      if (forMatch) {
        const varName = forMatch[1];
        const count = Math.min(35, Math.max(0, Number(evalExpr(forMatch[2], vars))));
        const body: ParsedLine[] = [];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > cur.indent) {
          body.push(lines[j]);
          j++;
        }
        for (let k = 0; k < count; k++) {
          if (cancelTokenRef.current !== token) return false;
          vars[varName] = k;
          const ok = await executeBlock(body, vars, token);
          if (!ok) return false;
        }
        i = j;
        continue;
      }

      // while cond:
      const whileMatch = stmt.match(/^while\s+(.+)\s*:$/);
      if (whileMatch) {
        const condExpr = whileMatch[1];
        const body: ParsedLine[] = [];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > cur.indent) {
          body.push(lines[j]);
          j++;
        }
        let guard = 0;
        const maxIterations = 45;
        while (guard < maxIterations && evalCondition(condExpr, vars)) {
          if (cancelTokenRef.current !== token) return false;
          const ok = await executeBlock(body, vars, token);
          if (!ok) return false;
          const yielded = await sleepMs(40, token);
          if (!yielded) return false;
          guard++;
        }
        if (guard >= maxIterations) {
          addConsoleLog('warn', `Vòng lặp while đạt giới hạn an toàn (${maxIterations} vòng).`);
        }
        i = j;
        continue;
      }

      // if cond: ... elif cond: ... else:
      const ifMatch = stmt.match(/^if\s+(.+)\s*:$/);
      if (ifMatch) {
        const branches: Array<{ cond: string | null; body: ParsedLine[] }> = [];
        const firstBody: ParsedLine[] = [];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > cur.indent) {
          firstBody.push(lines[j]);
          j++;
        }
        branches.push({ cond: ifMatch[1], body: firstBody });

        while (j < lines.length && lines[j].indent === cur.indent) {
          const branchStmt = lines[j].raw.trim();
          const elifMatch = branchStmt.match(/^elif\s+(.+)\s*:$/);
          if (elifMatch) {
            j++;
            const elifBody: ParsedLine[] = [];
            while (j < lines.length && lines[j].indent > cur.indent) {
              elifBody.push(lines[j]);
              j++;
            }
            branches.push({ cond: elifMatch[1], body: elifBody });
          } else if (branchStmt === 'else:') {
            j++;
            const elseBody: ParsedLine[] = [];
            while (j < lines.length && lines[j].indent > cur.indent) {
              elseBody.push(lines[j]);
              j++;
            }
            branches.push({ cond: null, body: elseBody });
            break;
          } else {
            break;
          }
        }

        for (const branch of branches) {
          if (branch.cond === null || evalCondition(branch.cond, vars)) {
            const ok = await executeBlock(branch.body, vars, token);
            if (!ok) return false;
            break;
          }
        }
        i = j;
        continue;
      }

      // Variable assignment: x = ...
      const assignMatch = stmt.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch && !stmt.startsWith('robot.') && !stmt.startsWith('time.')) {
        const val = Number(evalExpr(assignMatch[2], vars));
        vars[assignMatch[1]] = Number.isNaN(val) ? 0 : val;
        i++;
        continue;
      }

      // print(...)
      const printMatch = stmt.match(/^print\((.*)\)$/);
      if (printMatch) {
        const out = evalExpr(printMatch[1], vars);
        addConsoleLog('output', String(out));
        await sleepMs(50, token);
        i++;
        continue;
      }

      // time.sleep(sec)
      const sleepMatch = stmt.match(/^time\.sleep\((.+)\)$/);
      if (sleepMatch) {
        const sec = Math.min(8, Math.max(0.05, Number(evalExpr(sleepMatch[1], vars))));
        const ok = await sleepMs(sec * 1000, token);
        if (!ok) return false;
        i++;
        continue;
      }

      // robot.forward(s) / robot.backward(s)
      const moveMatch = stmt.match(/^robot\.(forward|backward)\((.*)\)$/);
      if (moveMatch) {
        const spd = moveMatch[2].trim() ? Number(evalExpr(moveMatch[2], vars)) : 0.6;
        const cmd: ScriptCommand = {
          id: cmdIdRef.current++,
          line: cur.lineNum,
          type: moveMatch[1] as 'forward' | 'backward',
          speed: Math.max(0.1, Math.min(1.0, spd)),
        };
        setActiveScriptCmd(cmd);
        await sleepMs(70, token);
        i++;
        continue;
      }

      // robot.turn_left(deg) / robot.turn_right(deg)
      const turnMatch = stmt.match(/^robot\.(turn_left|turn_right)\((.*)\)$/);
      if (turnMatch) {
        const deg = turnMatch[2].trim() ? Number(evalExpr(turnMatch[2], vars)) : 90;
        const cmd: ScriptCommand = {
          id: cmdIdRef.current++,
          line: cur.lineNum,
          type: turnMatch[1] as 'turn_left' | 'turn_right',
          degrees: deg,
        };
        setActiveScriptCmd(cmd);
        const turnMs = Math.max(120, ((Math.abs(deg) * Math.PI) / 180 / 2.4) * 1000);
        const ok = await sleepMs(turnMs, token);
        if (!ok) return false;
        setActiveScriptCmd({ id: cmdIdRef.current++, line: cur.lineNum, type: 'stop' });
        await sleepMs(70, token);
        i++;
        continue;
      }

      // robot.set_motors(l, r)
      const motorsMatch = stmt.match(/^robot\.set_motors\((.+),(.+)\)$/);
      if (motorsMatch) {
        const l = Number(evalExpr(motorsMatch[1], vars));
        const r = Number(evalExpr(motorsMatch[2], vars));
        setActiveScriptCmd({
          id: cmdIdRef.current++,
          line: cur.lineNum,
          type: 'set_motors',
          leftSpeed: l,
          rightSpeed: r,
        });
        await sleepMs(70, token);
        i++;
        continue;
      }

      // robot.stop()
      if (stmt === 'robot.stop()') {
        setActiveScriptCmd({ id: cmdIdRef.current++, line: cur.lineNum, type: 'stop' });
        await sleepMs(100, token);
        i++;
        continue;
      }

      addConsoleLog('error', `Dòng ${cur.lineNum}: Không hiểu cú pháp "${stmt}"`);
      i++;
    }
    return true;
  };

  const runCode = async () => {
    const token = ++cancelTokenRef.current;
    setIsCodeRunning(true);
    clearConsoleLogs();
    addConsoleLog('info', 'Bắt đầu biên dịch & thực thi mã lệnh JetBot...');

    const rawLines = codeText.split('\n');
    const parsed: ParsedLine[] = [];
    rawLines.forEach((line, idx) => {
      const noComment = line.split('#')[0];
      if (!noComment.trim()) return;
      const indent = noComment.search(/\S/);
      parsed.push({ lineNum: idx + 1, indent, raw: noComment });
    });

    const completed = await executeBlock(parsed, {}, token);
    if (cancelTokenRef.current === token) {
      setActiveScriptCmd({ id: cmdIdRef.current++, line: 0, type: 'stop' });
      setActiveCodeLine(null);
      setIsCodeRunning(false);
      if (completed) {
        addConsoleLog('success', 'Thực thi xong toàn bộ tập lệnh.');
      }
    }
  };

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setCodeText(codeText + '\n' + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = codeText.slice(0, start) + snippet + codeText.slice(end);
    setCodeText(next);
    setTimeout(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + snippet.length;
    }, 10);
  };

  const loadAutoSample = () => {
    stopExecution();
    setCodeText(AUTONOMOUS_SAMPLE_CODE);
    addConsoleLog('info', 'Đã nạp code mẫu: Tự động di chuyển & tránh vật cản.');
  };

  return (
    <aside className="fixed left-3 top-16 bottom-3 z-20 w-[min(450px,calc(100vw-24px))] flex flex-col rounded-xl border border-slate-700/80 bg-[#0b111b]/95 shadow-2xl overflow-hidden">
      {/* Header & Presets */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/75 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Code2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-xs font-bold tracking-wide text-white truncate">
              Ô NHẬP CODE TỰ ĐỘNG
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={loadAutoSample}
              className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3" />
              <span>Code mẫu tự động</span>
            </button>

            <select
              value=""
              onChange={(e) => {
                const found = PRESET_SCRIPTS.find((p) => p.id === e.target.value);
                if (found) setCodeText(found.code);
              }}
              aria-label="Chọn bài mẫu"
              className="px-2 py-1 text-[11px] rounded-md border border-slate-700 bg-slate-900 text-slate-200 cursor-pointer max-w-[135px]"
            >
              <option value="" disabled>
                Bài mẫu khác...
              </option>
              {PRESET_SCRIPTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Radar & Position Telemetry Strip */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-[11px] font-mono-tech tabular-nums">
          <span className="flex items-center gap-1 text-cyan-300 font-sans font-medium">
            <Radar className="w-3.5 h-3.5" />
            <span>RPLIDAR:</span>
          </span>
          <span className="text-slate-300">
            Trước <strong className={liveFront < 1.45 ? 'text-amber-300' : 'text-emerald-300'}>{liveFront.toFixed(2)}m</strong>
          </span>
          <span className="text-slate-300">
            Trái <strong className="text-cyan-300">{liveLeft.toFixed(2)}m</strong>
          </span>
          <span className="text-slate-300">
            Phải <strong className="text-cyan-300">{liveRight.toFixed(2)}m</strong>
          </span>
          <span className="text-slate-400 hidden sm:inline">
            ({robotPose.x.toFixed(1)}, {robotPose.z.toFixed(1)})
          </span>
        </div>

        {/* Quick Insert Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Tiến thẳng', code: 'robot.forward(0.7)\ntime.sleep(0.9)\n' },
            { label: 'Rẽ trái 90°', code: 'robot.turn_left(90)\n' },
            { label: 'Tự tránh cản', code: 'if lidar.front() < 1.4:\n    robot.turn_right(65)\nelse:\n    robot.forward(0.75)\n    time.sleep(0.7)\n' },
            { label: 'Đọc 3 hướng', code: 'print("T:" + str(lidar.front()) + " L:" + str(lidar.left()) + " R:" + str(lidar.right()))\n' },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => insertSnippet(btn.code)}
              className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-700 bg-slate-900 text-cyan-300 hover:border-cyan-400/50 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>{btn.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Explicit Code Input Box Label */}
      <label
        htmlFor="jetbot-python-editor"
        className="px-3 py-1.5 text-[11px] font-medium text-slate-400 bg-[#080d16] border-b border-slate-800/80 flex items-center justify-between"
      >
        <span>Ô nhập code Python (Chỉnh sửa hoặc dán code trực tiếp)</span>
        <span className="font-mono-tech text-slate-500">{codeText.split('\n').length} dòng</span>
      </label>

      {/* Code Editor */}
      <div className="relative flex-1 min-h-0 flex bg-[#070b12]">
        <div className="w-9 py-3 text-right pr-2 text-[11px] font-mono-tech text-slate-500 bg-slate-950/60 select-none overflow-hidden tabular-nums">
          {codeText.split('\n').map((_, idx) => (
            <div
              key={idx}
              className={`leading-5 ${
                activeCodeLine === idx + 1 ? 'text-cyan-300 font-bold bg-cyan-500/15 -mr-2 pr-2' : ''
              }`}
            >
              {idx + 1}
            </div>
          ))}
        </div>
        <textarea
          id="jetbot-python-editor"
          ref={textareaRef}
          value={codeText}
          onChange={(e) => setCodeText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              runCode();
            }
          }}
          placeholder="Nhập code Python điều khiển JetBot tại đây..."
          spellCheck={false}
          className="flex-1 w-full h-full resize-none bg-transparent p-3 text-xs font-mono-tech leading-5 text-slate-100 placeholder:text-slate-600 focus:outline-none lab-scroll"
        />
      </div>

      {/* Run / Stop / Reset Bar */}
      <div className="flex items-center gap-2 px-3 py-2 border-y border-slate-800 bg-slate-950/80">
        <button
          type="button"
          onClick={runCode}
          disabled={isCodeRunning}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{isCodeRunning ? 'Đang chạy tự động...' : 'Chạy code (Ctrl+Enter)'}</span>
        </button>

        <button
          type="button"
          onClick={stopExecution}
          disabled={!isCodeRunning}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-500/40 bg-rose-500/15 text-rose-300 disabled:opacity-40 cursor-pointer"
        >
          <Square className="w-3.5 h-3.5" />
          <span>Dừng lại</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopExecution();
            resetRobotPose(0, -6.5, 0);
          }}
          title="Đưa robot về tâm xuất phát"
          className="p-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Console Output */}
      <div className="h-36 flex flex-col bg-[#06090f]">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800/80 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Console</span>
          </span>
          <button
            type="button"
            onClick={clearConsoleLogs}
            className="flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Xóa</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto lab-scroll p-2.5 space-y-1 font-mono-tech text-[11px]">
          {consoleLogs.map((log) => (
            <div
              key={log.id}
              className={
                log.type === 'error'
                  ? 'text-rose-400'
                  : log.type === 'warn'
                  ? 'text-amber-300'
                  : log.type === 'success'
                  ? 'text-emerald-400'
                  : log.type === 'output'
                  ? 'text-cyan-200'
                  : 'text-slate-400'
              }
            >
              <span className="text-slate-500 mr-2">[{log.time}]</span>
              <span>{log.text}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
