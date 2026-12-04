'use strict';

function createWorkoutMusic(enabled, getPosition, report) {
  const titles = ['Voltaic', 'Enter the Party', 'Cipher', 'Club Diver', 'Cut and Run', 'Ice Flow', 'Electrodoodle', 'How it Begins'];
  const tracks = titles.map(title => title.toLowerCase().replace(/ /g, '-'));
  const clipSeconds = 30;
  let order = [], sources = [];
  let previousFirst;
  const storageKey = 'tabata-studio.first-music-track';
  let context, output, loading;
  let generation = 0, quiet = false;

  function shuffle(count) {
    order = [];
    try { previousFirst = localStorage.getItem(storageKey) || previousFirst; } catch {}
    while (order.length < count) {
      const bag = tracks.slice();
      const last = order[order.length - 1] || previousFirst;
      while (bag.length && order.length < count) {
        const choices = bag.length === tracks.length ? bag.filter(track => track !== last) : bag;
        const track = choices[Math.floor(Math.random() * choices.length)];
        order.push(track);
        bag.splice(bag.indexOf(track), 1);
      }
    }
  }

  function titleAt(seconds) {
    return titles[tracks.indexOf(order[Math.floor(seconds / clipSeconds)])];
  }

  function stop() {
    generation++;
    for (const source of sources) {
      source.stop();
      source.disconnect();
    }
    sources = [];
  }

  function duck(value) {
    quiet = value;
    if (output) output.gain.setTargetAtTime(value ? 0.18 : 0.65, context.currentTime, 0.06);
  }

  async function sync() {
    stop();
    if (!enabled.checked) return;
    const version = generation;
    try {
      if (!context) {
        try {
          if (navigator.audioSession) navigator.audioSession.type = 'playback';
        } catch { /* The browser may manage its own audio session. */ }
        context = new AudioContext();
        output = context.createGain();
        output.connect(context.destination);
        duck(quiet);
      }
      if (!loading) {
        loading = Promise.all(tracks.map(async track => {
          const response = await fetch('audio/music/' + track + '.mp3');
          if (!response.ok) throw Error('Music unavailable');
          return context.decodeAudioData(await response.arrayBuffer());
        })).catch(error => {
          loading = null;
          throw error;
        });
      }
      const [buffers] = await Promise.all([loading, context.resume()]);
      if (version !== generation) return;
      const position = getPosition();
      if (position === null) return;
      const current = Math.floor(position / clipSeconds);
      if (current >= order.length) return;
      const now = context.currentTime;
      for (let i = current; i < order.length; i++) {
        const delta = i * clipSeconds - position;
        const offset = Math.max(0, -delta);
        const source = context.createBufferSource();
        source.buffer = buffers[tracks.indexOf(order[i])];
        source.connect(output);
        source.start(now + Math.max(0, delta), offset, clipSeconds - offset);
        sources.push(source);
      }
      if (previousFirst !== order[0]) {
        previousFirst = order[0];
        try { localStorage.setItem(storageKey, previousFirst); } catch {}
      }
    } catch {
      if (version === generation) { stop(); report(); }
    }
  }

  return { sync, stop, duck, shuffle, titleAt };
}
