import React, { useEffect, useRef, useState } from 'react';
import {
  Accidental,
  Annotation,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveNote,
  Voice,
} from 'vexflow';
import { midiToVexKey } from '../../audio/musicTheory';

export interface StaffRenderItem {
  stepIndex?: number;
  midis: number[];
  duration: string;       // 'w' | 'h' | 'hd' | 'q' | 'qd' | '8' | '16'
  isRest?: boolean;
  label?: string;
  finger?: number;
  hand?: 'right' | 'left';
}

interface StaffNotationProps {
  clef: 'treble' | 'bass' | 'grand';
  keySignature?: string;   // e.g. 'C', 'G', 'F'
  timeSignature?: string;  // e.g. '4/4', '3/4'
  trebleNotes?: StaffRenderItem[];
  bassNotes?: StaffRenderItem[];
  activeStepIndex?: number | null;
  completedStepIndex?: number;
  preferFlat?: boolean;
  compact?: boolean;
  onSelectNote?: (midis: number[], stepIndex?: number) => void;
}

function buildStaveNote(
  item: StaffRenderItem,
  clef: 'treble' | 'bass',
  preferFlat: boolean,
  isActive: boolean,
  isDone: boolean
): StaveNote {
  const isDotted = item.duration.endsWith('d');
  const baseDur = isDotted ? item.duration.slice(0, -1) : item.duration;
  const durToken = item.isRest ? `${baseDur}r` : baseDur;

  if (item.isRest || item.midis.length === 0) {
    const restKey = clef === 'treble' ? 'b/4' : 'd/3';
    const note = new StaveNote({
      clef,
      keys: [restKey],
      duration: durToken,
    });
    if (isActive) {
      note.setStyle({ fillStyle: '#B68842', strokeStyle: '#B68842' });
    }
    return note;
  }

  const sorted = [...item.midis].sort((a, b) => a - b);
  const converted = sorted.map((m) => midiToVexKey(m, preferFlat));
  const note = new StaveNote({
    clef,
    keys: converted.map((c) => c.key),
    duration: durToken,
    auto_stem: true,
  });

  converted.forEach((c, idx) => {
    if (c.accidental) {
      note.addModifier(new Accidental(c.accidental), idx);
    }
  });

  if (isDotted) {
    // VexFlow 4 supports dot modifier via buildAndAttach or simple annotation; keep cleanly safe
    const ann = new Annotation('·');
    ann.setFont('Georgia', 16, 'bold');
    ann.setVerticalJustification(Annotation.VerticalJustify.CENTER);
    note.addModifier(ann, 0);
  }

  if (item.finger) {
    const ann = new Annotation(`${item.finger}`);
    ann.setFont('sans-serif', 11, 'bold');
    ann.setVerticalJustification(
      clef === 'treble' ? Annotation.VerticalJustify.TOP : Annotation.VerticalJustify.BOTTOM
    );
    note.addModifier(ann, 0);
  } else if (item.label) {
    const ann = new Annotation(item.label);
    ann.setFont('sans-serif', 11, 'normal');
    ann.setVerticalJustification(Annotation.VerticalJustify.BOTTOM);
    note.addModifier(ann, 0);
  }

  if (isActive) {
    const color = clef === 'bass' ? '#2F6396' : '#B68842';
    note.setStyle({ fillStyle: color, strokeStyle: color });
  } else if (isDone) {
    note.setStyle({ fillStyle: '#8D919A', strokeStyle: '#8D919A' });
  } else {
    note.setStyle({ fillStyle: '#141518', strokeStyle: '#141518' });
  }

  return note;
}

export const StaffNotation: React.FC<StaffNotationProps> = ({
  clef,
  keySignature,
  timeSignature,
  trebleNotes = [],
  bassNotes = [],
  activeStepIndex = null,
  completedStepIndex = -1,
  preferFlat = false,
  compact = false,
  onSelectNote,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(340);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(280, Math.floor(el.clientWidth));
      setWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    el.innerHTML = '';

    const height = clef === 'grand' ? (compact ? 236 : 256) : compact ? 132 : 146;
    const renderer = new Renderer(el, Renderer.Backends.SVG);
    renderer.resize(width, height);
    const context = renderer.getContext();
    context.setFont('sans-serif', 10);

    const staveX = clef === 'grand' ? 18 : 10;
    const staveW = Math.max(220, width - (clef === 'grand' ? 28 : 20));

    try {
      if (clef === 'grand') {
        const trebleStave = new Stave(staveX, 16, staveW);
        trebleStave.addClef('treble');
        if (keySignature && keySignature !== 'C') trebleStave.addKeySignature(keySignature);
        if (timeSignature) trebleStave.addTimeSignature(timeSignature);
        trebleStave.setContext(context).draw();

        const bassStave = new Stave(staveX, 108, staveW);
        bassStave.addClef('bass');
        if (keySignature && keySignature !== 'C') bassStave.addKeySignature(keySignature);
        if (timeSignature) bassStave.addTimeSignature(timeSignature);
        bassStave.setContext(context).draw();

        const brace = new StaveConnector(trebleStave, bassStave);
        brace.setType(StaveConnector.type.BRACE);
        brace.setContext(context).draw();

        const lineLeft = new StaveConnector(trebleStave, bassStave);
        lineLeft.setType(StaveConnector.type.SINGLE_LEFT);
        lineLeft.setContext(context).draw();

        const lineRight = new StaveConnector(trebleStave, bassStave);
        lineRight.setType(StaveConnector.type.SINGLE_RIGHT);
        lineRight.setContext(context).draw();

        const voices: Voice[] = [];
        const clickableNotes: { note: StaveNote; item: StaffRenderItem }[] = [];

        if (trebleNotes.length > 0) {
          const vfTreble = trebleNotes.map((item) => {
            const isActive = activeStepIndex !== null && item.stepIndex === activeStepIndex;
            const isDone = item.stepIndex !== undefined && item.stepIndex < completedStepIndex;
            const n = buildStaveNote(item, 'treble', preferFlat, isActive, isDone);
            clickableNotes.push({ note: n, item });
            return n;
          });
          const vT = new Voice({ num_beats: 4, beat_value: 4 }).setStrict(false);
          vT.addTickables(vfTreble);
          voices.push(vT);
        }

        if (bassNotes.length > 0) {
          const vfBass = bassNotes.map((item) => {
            const isActive = activeStepIndex !== null && item.stepIndex === activeStepIndex;
            const isDone = item.stepIndex !== undefined && item.stepIndex < completedStepIndex;
            const n = buildStaveNote(item, 'bass', preferFlat, isActive, isDone);
            clickableNotes.push({ note: n, item });
            return n;
          });
          const vB = new Voice({ num_beats: 4, beat_value: 4 }).setStrict(false);
          vB.addTickables(vfBass);
          voices.push(vB);
        }

        if (voices.length > 0) {
          const formatW = Math.max(120, staveW - (timeSignature ? 88 : 58));
          new Formatter().joinVoices(voices).format(voices, formatW);
          if (trebleNotes.length > 0) voices[0].draw(context, trebleStave);
          if (bassNotes.length > 0) {
            const bassVoice = trebleNotes.length > 0 ? voices[1] : voices[0];
            bassVoice.draw(context, bassStave);
          }
        }

        // Attach tap-to-hear interaction on rendered SVG noteheads
        if (onSelectNote) {
          clickableNotes.forEach(({ note, item }) => {
            const svgEl = note.getSVGElement();
            if (svgEl && !item.isRest && item.midis.length > 0) {
              svgEl.style.cursor = 'pointer';
              svgEl.addEventListener('click', () => onSelectNote(item.midis, item.stepIndex));
            }
          });
        }
      } else {
        const stave = new Stave(staveX, 12, staveW);
        stave.addClef(clef);
        if (keySignature && keySignature !== 'C') stave.addKeySignature(keySignature);
        if (timeSignature) stave.addTimeSignature(timeSignature);
        stave.setContext(context).draw();

        const items = clef === 'treble' ? trebleNotes : bassNotes;
        if (items.length > 0) {
          const clickableNotes: { note: StaveNote; item: StaffRenderItem }[] = [];
          const vfNotes = items.map((item) => {
            const isActive = activeStepIndex !== null && item.stepIndex === activeStepIndex;
            const isDone = item.stepIndex !== undefined && item.stepIndex < completedStepIndex;
            const n = buildStaveNote(item, clef, preferFlat, isActive, isDone);
            clickableNotes.push({ note: n, item });
            return n;
          });
          const voice = new Voice({ num_beats: 4, beat_value: 4 }).setStrict(false);
          voice.addTickables(vfNotes);
          const formatW = Math.max(120, staveW - (timeSignature ? 84 : 52));
          new Formatter().joinVoices([voice]).format([voice], formatW);
          voice.draw(context, stave);

          if (onSelectNote) {
            clickableNotes.forEach(({ note, item }) => {
              const svgEl = note.getSVGElement();
              if (svgEl && !item.isRest && item.midis.length > 0) {
                svgEl.style.cursor = 'pointer';
                svgEl.addEventListener('click', () => onSelectNote(item.midis, item.stepIndex));
              }
            });
          }
        }
      }
    } catch {
      // Fallback text if extreme narrow viewport fails VexFlow formatting
      el.innerHTML = '<div style="padding:16px;text-align:center;color:#787B84;font-size:0.84rem;">五线谱加载中...</div>';
    }
  }, [
    width,
    clef,
    keySignature,
    timeSignature,
    trebleNotes,
    bassNotes,
    activeStepIndex,
    completedStepIndex,
    preferFlat,
    compact,
    onSelectNote,
  ]);

  return (
    <div
      ref={hostRef}
      style={{
        width: '100%',
        overflow: 'hidden',
        background: '#FFFDF9',
        borderRadius: 12,
        border: '1px solid rgba(20, 21, 24, 0.08)',
      }}
      aria-label="五线谱"
    />
  );
};
