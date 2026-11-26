#!/usr/bin/env python3
"""Disposable published-Harness probe; no model call. See linked evidence."""
import os, pathlib, shutil, subprocess, sys, tempfile, time
runtime = pathlib.Path(sys.argv[1]).resolve()
node = pathlib.Path(sys.argv[2]).resolve()
root = pathlib.Path(tempfile.mkdtemp(prefix='dsh-probe-'))
plugin_dir = runtime / 'probe-repro'
plugin_dir.mkdir(exist_ok=True)
for name in ('plugin.mjs', 'audit.mjs', 'scoped.mjs'):
    shutil.copy(pathlib.Path(__file__).parent / name, plugin_dir / name)
for name in ('plugin', 'audit', 'scoped'):
    (root / (name + '.yml')).write_text('- insert:\n    - id: ' + name + '\n      name: ' + str(plugin_dir / (name + '.mjs')) + '\n')
env = os.environ.copy()
env['PATH'] = str(node / 'bin') + ':' + str(runtime / 'node_modules/.bin') + ':' + env['PATH']
for name, enabled in [('workspace-a', True), ('workspace-b', False)]:
    cwd = root / name; cwd.mkdir()
    env['DSH_HOME'] = str(root / ('home-' + name))
    args = ['dsh', '--profile', 'sdk-minimal', '--patch', str(root / 'audit.yml')]
    if enabled: args += ['--patch', str(root / 'plugin.yml')]
    p = subprocess.Popen(args, cwd=cwd, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    time.sleep(3)
    try: out, err = p.communicate('', timeout=10)
    except subprocess.TimeoutExpired:
        p.kill(); out, err = p.communicate(); print(name, 'TIMEOUT', file=sys.stderr); sys.exit(1)
    print(name, 'exit', p.returncode); print(err.strip())
    expected = 'AUDIT {"tool":true,"entry":true}' if enabled else 'AUDIT {"tool":false,"entry":false}'
    if p.returncode or expected not in err or (enabled and not all(x in err for x in ('PROBE_PLUGIN_APPLY', 'PROBE_SCHEMA true', 'PROBE_ASSEMBLY true true', '"value":"PROBE_RESULT"', 'PROBE_PLUGIN_DISPOSE', 'PROBE_REMOVED false false'))):
        sys.exit(1)
print('PROBE PASS: configuration-level isolation; no model or same-host workspace gate tested')

env['DSH_HOME'] = str(root / 'home-scoped')
env['PROBE_WORKSPACE_A'] = str(root / 'workspace-a')
env['PROBE_WORKSPACE_B'] = str(root / 'workspace-b')
p = subprocess.Popen(['dsh', '--profile', 'sdk-minimal', '--patch', str(root / 'scoped.yml')], cwd=root, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
time.sleep(4)
try: out, err = p.communicate('', timeout=10)
except subprocess.TimeoutExpired:
    p.kill(); p.communicate(); print('scoped TIMEOUT', file=sys.stderr); sys.exit(1)
print('scoped exit', p.returncode); print(err.strip())
if p.returncode or not all(x in err for x in ('SCOPE A true true', 'SCOPE B false false', 'SCOPE_A_DISPOSED false false', 'SCOPES_DISPOSED')): sys.exit(1)
print('SCOPED PASS: agent visibility, not automatic workspace binding or security containment')
