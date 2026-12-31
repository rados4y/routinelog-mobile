"""Exercise the released APK and real Android launcher, using only seeded emulator data."""
import os
import pathlib
import re
import shlex
import subprocess
import time
import xml.etree.ElementTree as ET
from PIL import Image

results = pathlib.Path('/tmp/widget-smoke-results')
results.mkdir(exist_ok=True)
package = 'pl.rados4y.routinelog'


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=45).decode(errors='replace')


def screen(name):
    # A cold React host can briefly have no accessibility root. Use a fresh
    # path and bounded retries so an old dump cannot masquerade as the new UI.
    for attempt in range(5):
        path = '/sdcard/widget-screen-' + str(time.monotonic_ns()) + '.xml'
        try:
            adb('shell', 'uiautomator', 'dump', path)
            xml = adb('shell', 'cat', path)
            root = ET.fromstring(xml)
            if not list(root.iter('node')):
                raise ValueError('Accessibility window is not ready.')
            break
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ET.ParseError, ValueError):
            if attempt == 4:
                raise
            time.sleep(1)
    (results / (name + '.xml')).write_text(xml)
    with (results / (name + '.png')).open('wb') as image:
        subprocess.run(['adb', 'exec-out', 'screencap', '-p'], stdout=image, check=True, timeout=30)
    return root


def tap(node):
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.attrib['bounds']))
    adb('shell', 'input', 'tap', str((x1 + x2) // 2), str((y1 + y2) // 2))


def find_label(root, label):
    return next((node for node in root.iter('node') if label in node.attrib.get('content-desc', '')), None)


def wait_label(label, name):
    for _ in range(10):
        time.sleep(2)
        root = screen(name)
        node = find_label(root, label)
        if node is not None:
            return root, node
    raise RuntimeError('Launcher did not display: ' + label)


def wait_text(text, name):
    for _ in range(10):
        time.sleep(2)
        root = screen(name)
        if any(text in node.attrib.get('text', '') for node in root.iter('node')):
            return root
    raise RuntimeError('App did not display: ' + text)


def widget_item(label, name):
    selected_tab = False
    # Section actions are inside the collection, so search both directions.
    for attempt in range(10):
        root = screen(name)
        node = find_label(root, label)
        if node is not None:
            return root, node
        tab = ('Show Tasks' if label.startswith(('Task:', 'Open task:', 'Add task')) else 'Show Daily note' if 'daily note' in label.lower() else 'Show Routines' if label.startswith(('Open routine:', 'Add routine')) else None)
        tab_node = find_label(root, tab) if tab else None
        if tab_node is not None and not selected_tab:
            selected_tab = True
            tap(tab_node)
            time.sleep(1)
            continue
        widget = find_label(root, 'RoutineLog today')
        if widget is None:
            # During a redraw only the launcher's host label may be accessible.
            widget = find_label(root, 'RoutineLog Today')
        if widget is None:
            raise RuntimeError('Launcher widget is missing while looking for ' + label)
        # Scroll the actual collection only. Dragging blank launcher space on
        # a non-scrollable short list can move/remove the entire home widget.
        collection = next((node for node in widget.iter('node')
                           if node.attrib.get('class') == 'android.widget.ListView'
                           and node.attrib.get('scrollable') == 'true'), None)
        if collection is None:
            raise RuntimeError('No scrollable widget content while looking for ' + label)
        left, top, right, bottom = map(int, re.findall(r'\d+', collection.attrib['bounds']))
        x = (left + right) // 2
        start, end = (80, 25) if attempt < 5 else (25, 80)
        adb('shell', 'input', 'swipe', str(x), str(top + (bottom - top) * start // 100), str(x), str(top + (bottom - top) * end // 100), '180')
        time.sleep(2)
    raise RuntimeError('Widget did not display ' + label)


def edit_widget_row(label, name):
    root, body = widget_item(label, name)
    # A previous visit may already have this task expanded. Use its visible
    # action instead of collapsing it and trying to scroll an empty collection.
    edit = find_label(root, 'Edit in app')
    if edit is None:
        tap(body)
        time.sleep(2)
        root, edit = widget_item('Edit in app', name + '-edit')
    tap(edit)


def verify_note_above_keyboard(name, date, text, html_field=False, input_label=None):
    time.sleep(2)
    windows = adb('shell', 'dumpsys', 'window', 'windows')
    (results / (name + '-windows.txt')).write_text(windows)
    keyboard_top = None
    # Insets describe the visible IME even if its transparent host window fills
    # the screen. Older Android dumps only expose the InputMethod frame.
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
            match = re.search(r'(?:mFrame|\bframe)=\[(\d+),(\d+)\]\[(\d+),(\d+)\]', window)
            if match and int(match[4]) > int(match[2]):
                # Gboard uses a transparent fill-screen host; its reported
                # visible inset excludes the transparent area above the keys.
                inset = re.search(r'mGivenVisibleInsets=\[\d+,(\d+)\]', window)
                keyboard_top = int(match[2]) + (int(inset[1]) if inset else 0)
                break
    if keyboard_top is None:
        raise RuntimeError('Could not measure the real Android software keyboard.')
    root = screen(name)
    editor = (next((node for node in root.iter('node')
                    if node.attrib.get('class') == 'android.widget.EditText'
                    and node.attrib.get('focused') == 'true'
                    and text in node.attrib.get('text', '')), None)
              if html_field else find_label(root, input_label or ('Daily note for ' + date)))
    if editor is None or text not in editor.attrib.get('text', ''):
        raise RuntimeError('The focused daily note did not retain entered text.')
    left, top, right, bottom = map(int, re.findall(r'\d+', editor.attrib['bounds']))
    minimum_height = 40 if input_label == 'Task description' else 100
    if top >= keyboard_top or bottom > keyboard_top or bottom - top < minimum_height:
        raise RuntimeError(f'Note field is obscured: {editor.attrib["bounds"]}, keyboard starts at {keyboard_top}.')
    # An accessibility rectangle alone can be clipped; also check actual text
    # pixels above the IME, rather than keyboard keys or surrounding labels.
    image = Image.open(results / (name + '.png')).convert('RGB').crop((left + 8, top + 8, right - 8, min(bottom, keyboard_top) - 8))
    ink = sum(1 for red, green, blue in image.getdata() if min(red, green, blue) > 150)
    if ink < 120:
        raise RuntimeError('Entered note text is not visibly rendered above the keyboard.')
    print(f'{name}: entered text visible above keyboard (field bottom {bottom}, IME top {keyboard_top}).')



def guide_control(label, name, editor=False):
    for _ in range(8):
        root = screen(name)
        nodes = list(root.iter('node'))
        for index, node in enumerate(nodes):
            if label not in (node.attrib.get('content-desc', ''), node.attrib.get('text', '')):
                continue
            # WebView exposes HTML labels separately from empty textareas.
            # Find the textbox following its visible label, like a user would.
            if editor:
                node = next((item for item in nodes[index + 1:]
                             if item.attrib.get('class') == 'android.widget.EditText'), None)
                if node is None:
                    continue
            x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.attrib['bounds']))
            if x2 > x1 and y2 > y1 and y1 > 100 and y2 < 1800:
                return root, node
        adb('shell', 'input', 'swipe', '450', '1500', '450', '650', '350')
        time.sleep(1)
    raise RuntimeError('Guide control missing: ' + label)


def verify_daily_tasks(date, from_launcher=False):
    # Back on the launcher switches to its default page and can hide a widget
    # placed on another page. Only dismiss IME/leave the app in the full flow.
    if not from_launcher:
        adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
        adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
    root, add = widget_item('Add task', 'task-widget-add')
    tap(add)
    root, editor = wait_label('Task description', 'task-editor')
    # Autofocus may already have opened IME and moved the field since the dump.
    # Tapping stale bounds can hit a keyboard key instead of the textbox.
    if editor.attrib.get('focused') != 'true':
        tap(editor)
    adb('shell', 'input', 'text', 'Native%swidget%stask')
    verify_note_above_keyboard('task-editor-keyboard', date, 'Native widget task', input_label='Task description')
    adb('shell', 'input', 'keyevent', 'KEYCODE_ENTER')
    # The dedicated translucent activity returns to the launcher after saving.
    # Do not send Home again: some launchers switch to a different home page.
    wait_label('RoutineLog today', 'task-entry-returned-to-widget')
    root, status = widget_item('Task: Native widget task. Pending. Complete task', 'task-widget-pending')
    tap(status)
    root, status = widget_item('Task: Native widget task. Done. Undo task', 'task-widget-done')
    tap(status)
    root, status = widget_item('Task: Native widget task. Pending. Complete task', 'task-widget-undone')
    edit_widget_row('Open task: Native widget task', 'task-widget-open')
    root, editor = wait_label('Task description', 'task-widget-editor')
    if editor.attrib.get('text') != 'Native widget task':
        raise RuntimeError('The widget did not open the existing task description.')
    # Autofocus may already have opened IME and moved the field since the dump.
    # Tapping stale bounds can hit a keyboard key instead of the textbox.
    if editor.attrib.get('focused') != 'true':
        tap(editor)
    adb('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END')
    adb('shell', 'input', 'text', '%sedited')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    root, save = wait_label('Save task', 'task-editor-edited')
    tap(save)
    time.sleep(2)
    # Stopping the app returns to the launcher underneath it. Another Home
    # press here could switch away from the page that contains the widget.
    adb('shell', 'am', 'force-stop', package)
    edit_widget_row('Open task: Native widget task edited', 'task-widget-persisted')
    root, editor = wait_label('Task description', 'task-editor-restarted')
    if editor.attrib.get('text') != 'Native widget task edited':
        raise RuntimeError('The daily task did not survive process restart.')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    root = screen('task-editor-close')
    # On a cold start Back may already dismiss an unchanged sheet. If the
    # keyboard consumed Back instead, close the sheet with its exact button.
    close = next((node for node in root.iter('node') if node.attrib.get('content-desc') == 'Close'), None)
    if close is not None:
        tap(close)
    print('Native widget added a description-only daily task, completed/undid it directly, opened editing and preserved changes after restart.')


def verify_change_guide(date):
    adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', 'routinelog://settings', package)
    root, request = wait_label('Request changes', 'settings')
    tap(request)
    wait_text('What would you change?', 'change-guide')
    root, field = guide_control('What should change?', 'change-guide-field', editor=True)
    tap(field)
    adb('shell', 'input', 'text', 'Native%sguide%srequest')
    verify_note_above_keyboard('change-guide-keyboard', date, 'Native guide request', html_field=True)
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    root, add = guide_control('Add change', 'change-guide-add')
    tap(add)
    time.sleep(2)
    adb('shell', 'am', 'force-stop', package)
    adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', 'routinelog://request-changes', package)
    time.sleep(3)
    root, generate = guide_control('Generate prompt', 'change-guide-restored')
    if not any('Native guide request' in node.attrib.get('text', '') for node in root.iter('node')):
        raise RuntimeError('The change-request draft did not survive process restart.')
    tap(generate)
    root, copy = guide_control('Copy instructions', 'change-guide-prompt')
    tap(copy)
    wait_text('Copied.', 'change-guide-copied')
    adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', shlex.quote('routinelog://widget-open?focus=note&date=' + date), package)
    root, note = wait_label('Daily note for ' + date, 'change-guide-paste-target')
    tap(note)
    adb('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END')
    adb('shell', 'input', 'keyevent', 'KEYCODE_PASTE')
    time.sleep(2)
    root = screen('change-guide-clipboard')
    note = find_label(root, 'Daily note for ' + date)
    if note is None or 'Update RoutineLog.' not in note.attrib.get('text', '') or 'Native guide request' not in note.attrib.get('text', ''):
        raise RuntimeError('Native clipboard did not contain the generated change instructions.')
    print('In-app HTML guide preserved its draft after restart and copied the generated request to the native Android clipboard.')


def verify_compact_editor(date):
    root, add = wait_label('Add routine', 'compact-editor-add')
    tap(add)
    root, name = wait_label('Routine name', 'compact-editor-name')
    tap(name)
    adb('shell', 'input', 'text', 'Native%sform%sdraft')
    verify_note_above_keyboard('compact-editor-keyboard', date, 'Native form draft', input_label='Routine name')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    root, frequency = wait_label('Set frequency', 'compact-editor-frequency')
    tap(frequency)
    for label in ['Daily', 'Selected days', 'Times per selected days', 'Every X days']:
        wait_label(label, 'compact-frequency-options')
    root, cancel = wait_label('Cancel frequency', 'compact-frequency-cancel')
    tap(cancel)
    root, close = wait_label('Close', 'compact-editor-close')
    tap(close)
    wait_label('Date marker legend', 'compact-editor-return')
    print('Compact routine form kept its input above the keyboard and exposed all four frequency modes without saving the draft.')


def widget_setup():
    root, settings = wait_label('Settings', 'open-widget-settings')
    tap(settings)
    root, help_row = wait_label('Home-screen widget', 'widget-settings')
    tap(help_row)
    return wait_label('Add home-screen widget', 'widget-pin-action')[1]


def verify_widget_sections(date):
    # Force-stop deliberately cancels Android widget PendingIntents. Persistence
    # was checked above; use normal Home navigation for live tab interactions.
    root = screen('before-widget-tabs')
    if find_label(root, 'RoutineLog today') is None and find_label(root, 'RoutineLog Today') is None:
        adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
        wait_label('RoutineLog today', 'widget-tabs-ready')
    root = screen('widget-tabs')
    note_tab = find_label(root, 'Show Daily note')
    if note_tab is not None:
        tap(note_tab)
        root, add = widget_item('Add daily note', 'compact-note-add')
        tap(add)
        root, editor = wait_label('Daily note for ' + date, 'compact-note-composer')
        adb('shell', 'input', 'text', 'Native%scompact%snote')
        verify_note_above_keyboard('compact-note-keyboard', date, 'Native compact note')
        root, save = wait_label('Save note', 'compact-note-save')
        tap(save)
        root, note = widget_item('Open daily note: Native compact note', 'compact-note-saved')
        root, tab = wait_label('Show Routines', 'compact-routines-tab')
        tap(tab)
        widget_item('Open routine:', 'compact-routines')
        root, tab = wait_label('Show Tasks', 'compact-tasks-tab')
        tap(tab)
        widget_item('Open task: Native widget task edited', 'compact-tasks-retained')
        print('Compact section tabs opened the note composer, saved its note and retained tasks while switching sections.')
    else:
        print('Launcher selected the stacked layout; compact sections are covered by the native serializer tests.')


def pin_widget(button):
    tap(button)
    time.sleep(3)
    root = screen('pin-dialog')
    confirm = next((node for node in root.iter('node') if node.attrib.get('text', '').lower() in ['add', 'add automatically', 'add to home screen']), None)
    if confirm is None:
        raise RuntimeError('Android did not display its add-widget confirmation.')
    tap(confirm)
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
    rendered = False
    for _ in range(15):
        time.sleep(2)
        root = screen('launcher')
        rendered = any('RoutineLog today' in node.attrib.get('content-desc', '') for node in root.iter('node'))
        if rendered:
            break
    if not rendered:
        raise RuntimeError('Widget did not render in the Android launcher.')
    print('Native launcher rendered RoutineLog Today.')
    return root


try:
    adb('install', '-r', '/tmp/routinelog-preview.apk')
    adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1')
    adb('logcat', '-c')
    # A freshly booted emulator can report ready before DNS is usable. Never
    # test the embedded APK by mistake when a compatible OTA is required.
    for _ in range(12):
        try:
            lookup = adb('shell', 'ping', '-c', '1', '-W', '1', 'u.expo.dev')
        except subprocess.CalledProcessError as error:
            lookup = error.output.decode(errors='replace')
        if re.search(r'PING .*\(', lookup):
            break
        time.sleep(2)
    button = None
    for attempt in range(4):
        adb('shell', 'am', 'start', '-n', package + '/.MainActivity')
        time.sleep(20)
        adb('shell', 'am', 'force-stop', package)
        adb('shell', 'am', 'start', '-n', package + '/.MainActivity')
        for _ in range(6):
            time.sleep(2)
            root = screen('app')
            button = find_label(root, 'Date marker legend')
            priority_ready = any('Priority: Must' in node.attrib.get('content-desc', '') or 'Priority: Should' in node.attrib.get('content-desc', '') for node in root.iter('node'))
            if button is not None and find_label(root, 'Add routine') is not None and priority_ready:
                break
        if button is not None and find_label(root, 'Add routine') is not None and priority_ready:
            print('Compatible frequency OTA is loaded; Must/Should labels are available.')
            break
        button = None
        print('Waiting for the compatible OTA download; retrying a cold launch.')
    if button is None:
        raise RuntimeError('Compatible sectioned Daily OTA did not load. Check Expo/DNS logs; the embedded older APK was not tested.')
    # Exercise inline daily notes and durable navigation on the real Android UI.
    date = adb('shell', 'date', '+%F').strip()
    if os.environ.get('ROUTINELOG_SMOKE_SCOPE') == 'tasks':
        verify_compact_editor(date)
        pin_widget(widget_setup())
        verify_daily_tasks(date, from_launcher=True)
        verify_widget_sections(date)
        print('Targeted native daily-task flow passed.')
        raise SystemExit(0)
    details = find_label(root, 'Routine details: Wyjście na spacer z psem')
    if details is not None:
        tap(details)
    root, add_note = guide_control('Add or edit daily note', 'daily-note-expand')
    tap(add_note)
    editor = None
    for _ in range(4):
        root = screen('daily-notes-editor')
        editor = find_label(root, 'Daily note for ' + date)
        if editor is not None:
            break
        adb('shell', 'input', 'swipe', '200', '650', '200', '300', '300')
    if editor is None:
        raise RuntimeError('Inline daily-note editor is missing below routines.')
    tap(editor)
    adb('shell', 'input', 'text', 'Native%sdaily%snote')
    verify_note_above_keyboard('daily-notes-keyboard', date, 'Native daily note')
    for line in range(1, 9):
        adb('shell', 'input', 'keyevent', 'KEYCODE_ENTER')
        adb('shell', 'input', 'text', 'Visible%sline%s' + str(line))
    verify_note_above_keyboard('daily-notes-long-keyboard', date, 'Visible line 8')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    root = wait_text('Saved on device', 'daily-notes-saved')
    notes_tab = find_label(root, 'Notes')
    if notes_tab is None:
        raise RuntimeError('Notes tab is missing.')
    tap(notes_tab)
    root = wait_text('Native daily note', 'daily-notes-list')
    edit = find_label(root, 'Edit note for ' + date)
    if edit is None:
        raise RuntimeError('Daily-note edit action is missing.')
    tap(edit)
    root, editor = wait_label('Daily note for ' + date, 'daily-notes-sheet')
    tap(editor)
    adb('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END')
    adb('shell', 'input', 'text', '%sSheet%sedition')
    verify_note_above_keyboard('daily-notes-sheet-keyboard', date, 'Sheet edition')
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    root = wait_text('Saved on device', 'daily-notes-sheet-saved')
    close = find_label(root, 'Close')
    if close is None:
        raise RuntimeError('Notes editor could not be closed.')
    tap(close)
    adb('shell', 'am', 'force-stop', package)
    adb('shell', 'am', 'start', '-n', package + '/.MainActivity')
    root, notes_tab = wait_label('Notes', 'daily-notes-restart')
    tap(notes_tab)
    root = wait_text('Native daily note', 'daily-notes-persisted')
    today_tab = find_label(root, 'Today')
    if today_tab is None:
        raise RuntimeError('Today tab is missing.')
    tap(today_tab)
    root, button = wait_label('Date marker legend', 'app')
    print('Native daily note saved inline, appeared in Notes and survived process restart.')
    root = pin_widget(widget_setup())
    widget = find_label(root, 'RoutineLog today')
    bounds = tuple(map(int, re.findall(r'\d+', widget.attrib['bounds'])))
    pixels = Image.open(results / 'launcher.png').convert('RGB').crop(bounds)
    # The panel fills the entire launcher allocation for every selected day.
    # Allow rounded corners and thin dividers, but no content-sized shrinkage.
    first = last = None
    gap = 0
    for y in range(pixels.height):
        light_row = sum(1 for x in range(pixels.width) if min(pixels.getpixel((x, y))) >= 230 and max(pixels.getpixel((x, y))) - min(pixels.getpixel((x, y))) < 8)
        if light_row / pixels.width >= 0.55:
            if first is None:
                first = y
            last = y + 1
            gap = 0
        elif first is not None:
            gap += 1
            if gap > 8:
                break
    if first is None:
        raise RuntimeError('The compact light panel is missing.')
    if last - first < pixels.height * 0.94:
        raise RuntimeError('Widget panel does not fill the allocated height.')
    pixels = pixels.crop((0, first, pixels.width, last))
    light = sum(1 for r, g, b in pixels.getdata() if min(r, g, b) >= 230 and max(r, g, b) - min(r, g, b) < 8)
    ratio = light / (pixels.width * pixels.height)
    if ratio < 0.55:
        raise RuntimeError('Widget does not have the reference light background.')
    print(f'Light widget background verified ({ratio:.0%} of widget pixels).')
    previous = find_label(root, 'Previous day')
    if previous is None:
        raise RuntimeError('Previous-day arrow is missing.')
    tap(previous)
    root, heading = wait_label('Return to today', 'previous-day')
    previous_widget = find_label(root, 'RoutineLog ')
    previous_bounds = tuple(map(int, re.findall(r'\d+', previous_widget.attrib['bounds'])))
    if previous_bounds != bounds:
        raise RuntimeError('Widget bounds changed when navigating to another day.')
    if find_label(root, 'Next status:') is not None:
        raise RuntimeError('Past-day routines must be read-only.')
    tap(heading)
    root, _ = wait_label('RoutineLog today', 'today-again')
    print('Date arrows and return-to-today verified.')
    candidate = find_label(root, '. Unchecked. Next status: Done')
    if candidate is None:
        raise RuntimeError('No seeded routine is available for status cycling.')
    name = candidate.attrib['content-desc'].split('. Unchecked.')[0]
    for status in ['Done', 'Not done', 'Skipped', 'Unchecked']:
        # Tap the circular status area on the right of the routine row.
        x1, y1, x2, y2 = map(int, re.findall(r'\d+', candidate.attrib['bounds']))
        adb('shell', 'input', 'tap', str(x2 - (y2 - y1) // 2), str((y1 + y2) // 2))
        root, candidate = wait_label(name + '. ' + status + '.', 'status-' + status.lower().replace(' ', '-'))
        if find_label(root, 'RoutineLog today') is None:
            raise RuntimeError('Routine click unexpectedly opened the app.')
    print('Native circular control cycled all four statuses without opening the app.')
    edit_widget_row('Open routine: ' + name, 'routine-link')
    root, _ = wait_label('Edit routine: ' + name, 'focused-routine')
    if find_label(root, 'Status: ' + name + '. Unchecked.') is None:
        raise RuntimeError('Opening a routine changed its status.')
    details = find_label(root, 'Routine details: ' + name)
    tap(details)
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
    edit_widget_row('Open routine: ' + name, 'repeat-routine-link')
    wait_label('Edit routine: ' + name, 'focused-routine-again')
    print('Routine name opened expanded details without changing status, including a repeated warm link.')
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
    root, note_link = widget_item('Open daily note:', 'widget-note')
    if 'Native daily note' not in note_link.attrib.get('content-desc', ''):
        raise RuntimeError('The widget did not show the saved daily-note preview.')
    edit_widget_row('Open daily note:', 'widget-note-edit')
    root, editor = wait_label('Daily note for ' + date, 'widget-focused-note')
    if editor.attrib.get('focused') != 'true':
        raise RuntimeError('Widget note link did not focus the inline editor.')
    verify_note_above_keyboard('widget-focused-note-keyboard', date, 'Native daily note')
    adb('shell', 'input', 'keyevent', 'KEYCODE_MOVE_END')
    adb('shell', 'input', 'text', '%sWidget%sedition')
    time.sleep(2)
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')
    adb('shell', 'input', 'keyevent', 'KEYCODE_HOME')
    root, note_link = widget_item('Open daily note:', 'widget-note-updated')
    if 'Widget edition' not in note_link.attrib.get('content-desc', ''):
        time.sleep(3)
        root, note_link = widget_item('Open daily note:', 'widget-note-updated')
    if 'Widget edition' not in note_link.attrib.get('content-desc', ''):
        raise RuntimeError('Editing the daily note did not refresh its widget preview.')
    edit_widget_row('Open daily note:', 'widget-note-edit-again')
    wait_label('Daily note for ' + date, 'widget-note-reopened')
    verify_note_above_keyboard('widget-note-reopened-keyboard', date, 'Widget edition')
    print('Widget displayed the daily note, opened its focused editor and refreshed after editing.')
    verify_daily_tasks(date)
    verify_change_guide(date)
except Exception:
    root = screen('failure')
    labels = [node.attrib.get('text') or node.attrib.get('content-desc') for node in root.iter('node')]
    print('Seeded emulator screen:', [label for label in labels if label][:40])
    raise
finally:
    (results / 'logcat.txt').write_text(adb('logcat', '-d', '-v', 'brief'))
    (results / 'widgets.txt').write_text(adb('shell', 'dumpsys', 'appwidget'))
