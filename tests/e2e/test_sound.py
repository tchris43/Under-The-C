"""The first note sounds on iPad Safari.

iPad Safari starts audio switched off ("suspended") until a tap, takes a moment to switch it on, and switches it off
again ("interrupted") when screen recording starts. These tests swap the browser's audio for a pretend one that
behaves like that and records what the games ask it to do, so they run the same in every browser, with no speakers.
"""
from helpers import answer_flash, answer_who, clean

FAKE_AUDIO = """
(() => {
  const log = [];
  window.__audio = { log, ctx: null };
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = extra => Object.assign({ connect() {} }, extra);
  class FakeAudio {
    constructor() {
      this.state = 'suspended'; this.currentTime = 0; this.destination = node(); this._fns = []; this._wake = [];
      window.__audio.ctx = this;
    }
    addEventListener(type, fn) { if (type === 'statechange') this._fns.push(fn); }
    _set(state) { this.state = state; this._fns.forEach(f => f()); }
    resume() { log.push('resume'); return new Promise(res => this._wake.push(res)); }
    createDynamicsCompressor() { return node({ threshold: param(), ratio: param() }); }
    createGain() { return node({ gain: param() }); }
    createBiquadFilter() { return node({ type: '', Q: param(), frequency: param() }); }
    createBuffer() { return {}; }
    createBufferSource() { return node({ buffer: null, start: () => log.push('blip') }); }
    createOscillator() {
      return node({ type: '', frequency: param(), start: () => log.push('note:' + this.state), stop() {} });
    }
  }
  window.AudioContext = FakeAudio;
  window.webkitAudioContext = FakeAudio;
  // The test's stand-in for iPad audio finishing switching on.
  window.__wake = () => { const c = window.__audio.ctx; c._set('running'); c._wake.splice(0).forEach(r => r()); };
})();
"""


def notes(page):
    return [e for e in page.evaluate("window.__audio.log") if e.startswith("note")]


def log(page):
    return page.evaluate("window.__audio.log")


def open_game(page, base_url, game):
    page.add_init_script(FAKE_AUDIO)
    page.goto(base_url + game + "/")
    page.click("#playBtn")


def test_the_play_tap_switches_audio_on(page, base_url):
    open_game(page, base_url, "who-lives-here")
    # The tap itself asks for audio and plays the silent blip iPad Safari needs, before any note is wanted
    assert "resume" in log(page)
    assert "blip" in log(page)
    clean(page)


def test_who_lives_here_first_note_waits_for_audio(page, base_url):
    open_game(page, base_url, "who-lives-here")
    answer_who(page)  # right answer while audio is still switching on
    assert notes(page) == []  # not played into silence
    page.evaluate("window.__wake()")
    assert notes(page) and all(n == "note:running" for n in notes(page))
    clean(page)


def test_note_flash_first_note_waits_for_audio(page, base_url):
    open_game(page, base_url, "note-flash")
    answer_flash(page)
    assert notes(page) == []
    page.evaluate("window.__wake()")
    assert notes(page) and all(n == "note:running" for n in notes(page))
    clean(page)


def test_sound_comes_back_after_screen_recording_interrupts_it(page, base_url):
    open_game(page, base_url, "note-flash")
    page.evaluate("window.__wake()")
    page.evaluate("window.__audio.ctx._set('interrupted')")  # what iOS does when screen recording starts
    before = log(page).count("resume")
    answer_flash(page)
    assert log(page).count("resume") > before  # the tap asks for audio again
    assert notes(page) == []
    page.evaluate("window.__wake()")
    assert notes(page) and all(n == "note:running" for n in notes(page))
    clean(page)


def test_once_audio_is_on_notes_play_right_away(page, base_url):
    open_game(page, base_url, "who-lives-here")
    page.evaluate("window.__wake()")
    answer_who(page)
    assert notes(page) and all(n == "note:running" for n in notes(page))
    clean(page)


FAKE_SESSION = """
window.__session = { type: 'auto' };
Object.defineProperty(navigator, 'audioSession', { value: window.__session, configurable: true });
"""


def test_notes_are_heard_when_the_ipad_is_on_silent(page, base_url):
    page.add_init_script(FAKE_SESSION)
    open_game(page, base_url, "who-lives-here")
    assert page.evaluate("window.__session.type") == "playback"  # what iPad Safari needs to ignore silent mode
    clean(page)


def test_sound_still_works_where_browsers_have_no_silent_setting(page, base_url):
    page.add_init_script("Object.defineProperty(navigator, 'audioSession', { value: undefined, configurable: true })")
    open_game(page, base_url, "who-lives-here")
    page.evaluate("window.__wake()")
    answer_who(page)
    assert notes(page)
    clean(page)
