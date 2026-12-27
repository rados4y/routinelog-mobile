"""Verify the translucent activity and Android IME using isolated emulator data."""
import pathlib
import os
import re
import shlex
import subprocess
import time
import xml.etree.ElementTree as ET
from PIL import Image, ImageChops, ImageStat

package = 'pl.rados4y.routinelog'
results = pathlib.Path('/tmp/widget-smoke-results')
results.mkdir(exist_ok=True)


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=60).decode(errors='replace')


def capture(name):
    for _ in range(6):
        path = '/sdcard/composer-' + str(time.monotonic_ns()) + '.xml'
        try:
            adb('shell', 'uiautomator', 'dump', path)
            xml = adb('shell', 'cat', path)
            root = ET.fromstring(xml)
            if not list(root.iter('node')):
                raise ValueError('UI not ready')
            break
        except (ValueError, ET.ParseError, subprocess.CalledProcessError):
            time.sleep(1)
    else:
        raise RuntimeError('No fresh accessibility hierarchy.')
    (results / (name + '.xml')).write_text(xml)
    with (results / (name + '.png')).open('wb') as output:
        subprocess.run(['adb', 'exec-out', 'screencap', '-p'], stdout=output, check=True, timeout=30)
    return root


def wait(label, name):
    for _ in range(16):
        root = capture(name)
        for node in root.iter('node'):
            if label == node.attrib.get('content-desc') or label in node.attrib.get('text', ''):
                return node
        time.sleep(1)
    raise RuntimeError('Missing control: ' + label)


def tap(node):
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.attrib['bounds']))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))


def home():
    adb('shell', 'am', 'force-stop', package)
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
    time.sleep(2)
    capture('launcher-baseline')


def open_composer(kind, date):
    # Diagnostic scope exercises the previous APK's activity directly while a
    # routing fix builds. Release scope must still prove implicit URI routing.
    if os.environ.get('ROUTINELOG_SMOKE_SCOPE') == 'composer-direct':
        version = re.search(r'versionCode=(\d+)', adb('shell', 'dumpsys', 'package', package))
        if version is None:
            raise RuntimeError('Cannot identify the installed composer APK.')
        scheme = 'routinelog' if int(version[1]) == 6 else 'routinelog-composer'
        uri = f'{scheme}://compose?kind={kind}&date={date}'
        adb('shell', 'am', 'start', '-W', '-n', package + '/.RoutineLogComposerActivity', '-d', shlex.quote(uri))
        return wait_editor(kind, date)
    uri = f'routinelog-composer://compose?kind={kind}&date={date}'
    resolved = adb('shell', 'cmd', 'package', 'resolve-activity', '--brief', '-a', 'android.intent.action.VIEW', '-d', shlex.quote(uri), '-p', package)
    if 'RoutineLogComposerActivity' not in resolved:
        raise RuntimeError('Compose URI resolved to the wrong activity: ' + resolved)
    adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', shlex.quote(uri), '-p', package)
    return wait_editor(kind, date)


def wait_editor(kind, date):
    label = 'Task description' if kind == 'task' else 'Daily note for ' + date
    editor = wait(label, 'composer-' + kind)
    if editor.attrib.get('focused') != 'true':
        raise RuntimeError('The composer input did not autofocus.')
    return editor


def verify_keyboard_and_launcher(label, name):
    time.sleep(2)
    root = capture(name)
    windows = adb('shell', 'dumpsys', 'window', 'windows')
    (results / (name + '-windows.txt')).write_text(windows)
    keyboard_top = None
    for line in windows.splitlines():
        if re.search(r'(?:mType|type)=ime\b', line) and re.search(r'(?:mVisible|visible)=true', line):
            match = re.search(r'(?:mFrame|\bframe)=\[(\d+),(\d+)\]\[(\d+),(\d+)\]', line)
            if match and int(match[4]) > int(match[2]):
                keyboard_top = int(match[2])
                break
    if keyboard_top is None:
        for window in re.split(r'\n\s*Window #', windows):
            if not re.search(r'Window\{[^\n]*InputMethod[^\n]*\}:', window):
                continue
            if not re.search(r'\bisVisible=true\b', window):
                continue
            match = re.search(r'(?:mFrame|\bframe)=\[(\d+),(\d+)\]\[(\d+),(\d+)\]', window)
            if match and int(match[4]) > int(match[2]):
                # Gboard's transparent host can fill the screen. Its visible
                # content begins at the window frame plus this reported inset.
                inset = re.search(r'mGivenVisibleInsets=\[\d+,(\d+)\]', window)
                keyboard_top = int(match[2]) + (int(inset[1]) if inset else 0)
                break
    if keyboard_top is None:
        raise RuntimeError('Software keyboard is not visibly measured.')
    editor = next((node for node in root.iter('node') if node.attrib.get('content-desc') == label), None)
    if editor is None:
        raise RuntimeError('Composer editor missing.')
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', editor.attrib['bounds']))
    if y2 > keyboard_top or y2 - y1 < 40:
        raise RuntimeError(f'Editor obscured by IME: {editor.attrib["bounds"]}, IME top {keyboard_top}.')
    save_label = 'Add task' if label == 'Task description' else 'Save note'
    save = next((node for node in root.iter('node') if node.attrib.get('content-desc') == save_label), None)
    if save is None:
        raise RuntimeError('Composer save button is missing.')
    left, top, right, bottom = map(int, re.findall(r'\d+', save.attrib['bounds']))
    if bottom > keyboard_top or bottom - top < 40:
        raise RuntimeError('The save button is obscured by the keyboard.')
    activity = adb('shell', 'dumpsys', 'activity', 'activities')
    (results / (name + '-activities.txt')).write_text(activity)
    if not re.search(r'(?:mResumedActivity|topResumedActivity)[^\n]*RoutineLogComposerActivity', activity):
        raise RuntimeError('The separate composer activity is not in the foreground.')
    # Compare a top launcher region, above both card and keyboard. It should
    # remain the same background under the theme's dim layer, not a black app.
    before = Image.open(results / 'launcher-baseline.png').convert('RGB')
    after = Image.open(results / (name + '.png')).convert('RGB')
    region = (0, int(before.height * .09), before.width, min(int(before.height * .32), max(1, y1 - 20)))
    if region[3] <= region[1]:
        raise RuntimeError('No visible launcher region above the composer.')
    expected = before.crop(region).point(lambda value: int(value * .68))
    difference = ImageStat.Stat(ImageChops.difference(expected, after.crop(region)))
    if max(difference.mean) > 48:
        raise RuntimeError('Background does not resemble the dimmed launcher.')
    print(f'{name}: focused input above IME, separate activity, launcher visible (mean difference {difference.mean}).')


def wait_closed():
    for _ in range(15):
        current = adb('shell', 'dumpsys', 'activity', 'activities')
        resumed = [line for line in current.splitlines() if re.search(r'(?:mResumedActivity|topResumedActivity)', line)]
        if resumed and not any('RoutineLogComposerActivity' in line for line in resumed):
            return
        time.sleep(1)
    raise RuntimeError('Composer did not close after a persisted save.')


try:
    adb('install', '-r', '/tmp/routinelog-preview.apk')
    adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1')
    adb('logcat', '-c')
    date = adb('shell', 'date', '+%Y-%m-%d').strip()
    home()
    open_composer('task', date)
    adb('shell', 'input', 'text', 'NativeQuickTask')
    verify_keyboard_and_launcher('Task description', 'task-keyboard')
    adb('shell', 'input', 'keyevent', 'KEYCODE_ENTER')
    wait_closed()
    home()
    adb('shell', 'am', 'start', '-W', '-n', package + '/.MainActivity')
    wait('Edit task: NativeQuickTask', 'task-persisted-in-app')
    home()
    open_composer('note', date)
    adb('shell', 'input', 'text', 'NativeQuickNote')
    verify_keyboard_and_launcher('Daily note for ' + date, 'note-keyboard')
    tap(wait('Save note', 'note-save'))
    wait_closed()
    home()
    editor = open_composer('note', date)
    if 'NativeQuickNote' not in editor.attrib.get('text', ''):
        raise RuntimeError('The dated note did not persist across process restart.')
    adb('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END')
    adb('shell', 'input', 'text', '%supdated')
    tap(wait('Save note', 'note-updated'))
    wait_closed()
    home()
    editor = open_composer('note', date)
    if 'NativeQuickNote updated' not in editor.attrib.get('text', ''):
        raise RuntimeError('The same daily note did not retain its edit.')
    print('Native task and dated-note entry, IME visibility, launcher transparency, and restart persistence passed. Scope: ' + os.environ.get('ROUTINELOG_SMOKE_SCOPE', 'composer'))
finally:
    try:
        capture('final')
    except Exception as error:
        print('Final UI capture unavailable:', error)
    (results / 'composer-logcat.txt').write_text(adb('logcat', '-d', '-v', 'brief'))
