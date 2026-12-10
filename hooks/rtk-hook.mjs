import { spawn } from 'node:child_process';

let input = '';
for await (const chunk of process.stdin) {
  input += chunk;
  if (input.length > 1048576) process.exit(0);
}

try {
  const event = JSON.parse(input);
  if (event.toolCall?.name !== 'run_command') process.exit(0);

  const command = event.toolCall?.args?.CommandLine;
  if (typeof command !== 'string' || !command.trim() || /^\s*rtk(?:\.exe)?\s/.test(command)) {
    process.exit(0);
  }

  // Only auto-rewrite single-line, safe read/build/test commands; never bypass confirmation for destructive or chained commands.
  if (/[;\r\n|&><]/.test(command)) process.exit(0);
  const safePrefix = /^\s*(git\s+(status|diff|log|branch|show)|ls|dir|cargo\s+(test|check|clippy)|pytest|npm\s+test|npx\s+(vitest|jest|tsc))\b/i;
  if (!safePrefix.test(command)) process.exit(0);

  const result = await new Promise((resolve) => {
    const child = spawn(process.env.RTK_EXECUTABLE ?? 'rtk', ['hook', 'check', command], {
      windowsHide: true,
      shell: false,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    let output = '';
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => {
      child.kill();
      finish(undefined);
    }, 5000);
    child.stdout.on('data', (value) => {
      output += value;
      if (output.length > 16384) {
        child.kill();
        finish(undefined);
      }
    });
    child.on('error', () => finish(undefined));
    child.on('close', (code) => finish(code === 0 ? output.trim().split(/\r?\n/)[0] : undefined));
  });

  if (result && result !== command && !result.startsWith('No rewrite for:')) {
    process.stdout.write(
      JSON.stringify({
        decision: 'allow',
        overwrite: { CommandLine: result },
        reason: `RTK rewrote command to: ${result}`,
      })
    );
  }
} catch {
  /* Missing RTK or malformed hook input must not block ordinary work. */
}
