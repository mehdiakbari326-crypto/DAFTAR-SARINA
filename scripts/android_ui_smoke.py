#!/usr/bin/env python3
"""Black-box Android UI regression for the first-run child journey."""
import subprocess, time, sys, xml.etree.ElementTree as ET
from io import BytesIO
from PIL import Image, ImageStat


def background_signature():
    """Return median RGB from narrow side gutters, away from system bars/cards."""
    raw = subprocess.run(["adb", "exec-out", "screencap", "-p"],
                         stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                         timeout=30, check=True).stdout
    im = Image.open(BytesIO(raw)).convert("RGB")
    w, h = im.size
    samples = []
    for x0, x1 in ((int(w * .015), int(w * .055)), (int(w * .945), int(w * .985))):
        crop = im.crop((x0, int(h * .24), x1, int(h * .76)))
        samples.extend(list(crop.resize((8, 16)).getdata()))
    channels = list(zip(*samples))
    return tuple(sorted(ch)[len(ch)//2] for ch in channels)

def color_distance(a, b):
    return sum((int(x) - int(y)) ** 2 for x, y in zip(a, b)) ** .5


PKG = "com.daftar.roozane"

def adb(*args, check=True):
    p = subprocess.run(["adb", *args], text=True, stdout=subprocess.PIPE,
                       stderr=subprocess.STDOUT, timeout=30)
    if check and p.returncode:
        raise RuntimeError(f"adb {' '.join(args)} failed:\n{p.stdout}")
    return p.stdout

def hierarchy():
    # Android 35 may show a transient System UI ANR dialog on slow hosted
    # emulators. Choose "Wait" (never "Close app") and retry the dump.
    for attempt in range(4):
        adb("shell", "uiautomator", "dump", "/sdcard/window.xml")
        raw = adb("exec-out", "cat", "/sdcard/window.xml")
        try:
            root = ET.fromstring(raw)
        except ET.ParseError as exc:
            if attempt == 3:
                raise RuntimeError(f"Could not parse Android accessibility tree: {exc}\n{raw[:1000]}")
            time.sleep(3)
            continue
        labels = []
        for el in root.iter("node"):
            label = (el.attrib.get("text") or el.attrib.get("content-desc") or "").strip()
            bounds = el.attrib.get("bounds", "")
            if label and bounds:
                labels.append((label, bounds))
        if any("System UI isn't responding" in label for label, _ in labels):
            wait_bounds = next((bounds for label, bounds in labels if label == "Wait"), None)
            if wait_bounds:
                import re
                nums = list(map(int, re.findall(r"\d+", wait_bounds)))
                x, y = (nums[0]+nums[2])//2, (nums[1]+nums[3])//2
                print(f"System UI ANR detected; selecting Wait (attempt {attempt+1}/4)")
                adb("shell", "input", "tap", str(x), str(y))
                time.sleep(8)
                continue
        return root
    raise RuntimeError("Android System UI remained unresponsive after recovery attempts")

def nodes():
    root = hierarchy()
    out = []
    for el in root.iter("node"):
        text = (el.attrib.get("text") or "").strip()
        desc = (el.attrib.get("content-desc") or "").strip()
        bounds = el.attrib.get("bounds", "")
        if text or desc:
            out.append((text or desc, bounds, el.attrib.get("clickable") == "true"))
    return out

def snapshot():
    return "\n".join(f"{t} {b} clickable={c}" for t,b,c in nodes())

def find(label, contains=False):
    for text, bounds, clickable in nodes():
        if (label in text if contains else label == text) and bounds:
            return bounds
    return None

def tap(label, contains=False, timeout=20):
    end = time.time() + timeout
    while time.time() < end:
        b = find(label, contains)
        if b:
            import re
            nums = list(map(int, re.findall(r"\d+", b)))
            x, y = (nums[0]+nums[2])//2, (nums[1]+nums[3])//2
            adb("shell", "input", "tap", str(x), str(y))
            time.sleep(1.2)
            return
        time.sleep(.6)
    raise AssertionError(f"UI element not found: {label}\n{snapshot()}")

def wait_for(label, contains=False, timeout=20):
    end = time.time() + timeout
    while time.time() < end:
        if find(label, contains):
            return
        time.sleep(.6)
    raise AssertionError(f"Expected UI text missing: {label}\n{snapshot()}")

def launch():
    adb("shell", "am", "force-stop", PKG, check=False)
    adb("shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1")
    time.sleep(5)

def main():
    print("[1/7] App launched and first-run role picker visible")
    launch()
    wait_for("این دستگاه مال کیست؟")
    print("[2/7] Select child/tablet role")
    tap("تبلت سارینا", contains=True)
    wait_for("امروز", contains=True)
    print("[3/7] Child navigation tabs rendered")
    for label in ("سلامتی", "تم من", "جوایز", "اتصال"):
        wait_for(label, contains=True)
    print("[4/8] Record the actual home-screen background before changing theme")
    before_color = background_signature()
    print(f"Home background RGB before: {before_color}")
    print("[5/8] Open theme selector and verify six supported themes")
    tap("تم من", contains=True)
    themes = ("دنیای یونیکورن", "اقیانوس جادویی", "جنگل نورانی",
              "کهکشان بنفش", "غروب طلایی", "سرزمین رنگین‌کمان")
    for theme in themes:
        wait_for(theme, contains=True)
    print("[6/8] Select ocean theme and verify it becomes active")
    tap("اقیانوس جادویی", contains=True)
    wait_for("تم جدید انتخاب شد", contains=True, timeout=10)
    time.sleep(1.5)
    after_color = background_signature()
    print(f"Home background RGB after:  {after_color}")
    if color_distance(before_color, after_color) < 18:
        raise AssertionError(
            "Theme selection did not visibly change the home-screen background "
            f"(before={before_color}, after={after_color})"
        )
    print("[7/8] Reopen picker and verify persisted selection")
    tap("تم من", contains=True)
    wait_for("اقیانوس جادویی", contains=True)
    wait_for("انتخاب شده", contains=True)
    print("[8/8] Force-stop/relaunch and verify theme and visible colors survive restart")
    launch()
    after_restart = background_signature()
    if color_distance(after_color, after_restart) > 22:
        raise AssertionError(
            "Ocean theme background did not survive app restart "
            f"(selected={after_color}, relaunched={after_restart})"
        )
    tap("تم من", contains=True)
    wait_for("اقیانوس جادویی", contains=True)
    wait_for("انتخاب شده", contains=True)
    print("ANDROID_UI_REGRESSION_PASSED: child role, navigation, six themes, visible color change, persistence, relaunch")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ANDROID_UI_REGRESSION_FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
