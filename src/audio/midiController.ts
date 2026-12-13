import type { MidiDeviceInfo } from '../types';

export type MidiSupportStatus = 'unsupported' | 'idle' | 'connected' | 'denied' | 'error';

export interface MidiNoteEvent {
  type: 'noteon' | 'noteoff' | 'sustain';
  midi?: number;
  velocity?: number;
  sustainDown?: boolean;
  deviceName: string;
}

type NoteListener = (ev: MidiNoteEvent) => void;
type StateListener = (state: {
  status: MidiSupportStatus;
  devices: MidiDeviceInfo[];
  message: string;
}) => void;

class MidiController {
  private access: MIDIAccess | null = null;
  private status: MidiSupportStatus = 'idle';
  private devices: MidiDeviceInfo[] = [];
  private message = '点击连接外接电子钢琴或 MIDI 键盘';

  private noteListeners = new Set<NoteListener>();
  private stateListeners = new Set<StateListener>();

  constructor() {
    if (!this.isSupported()) {
      this.status = 'unsupported';
      const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
      this.message = isIOS
        ? '当前 iOS Safari 不支持 Web MIDI API。您可在电脑端 Chrome / Edge 或 Android Chrome 中连接真实电钢琴，手机端可正常使用虚拟钢琴与麦克风辅助识别。'
        : '当前浏览器不支持 Web MIDI API，建议使用桌面或 Android 版 Chrome / Edge 连接电钢琴。';
    }
  }

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
  }

  public getState() {
    return {
      status: this.status,
      devices: this.devices,
      message: this.message,
    };
  }

  public onNote(listener: NoteListener): () => void {
    this.noteListeners.add(listener);
    return () => this.noteListeners.delete(listener);
  }

  public onState(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.getState());
    return () => this.stateListeners.delete(listener);
  }

  private emitState() {
    const snap = this.getState();
    this.stateListeners.forEach((fn) => fn(snap));
  }

  public async connect(): Promise<boolean> {
    if (!this.isSupported()) {
      this.emitState();
      return false;
    }

    try {
      this.access = await navigator.requestMIDIAccess({ sysex: false });
      this.access.onstatechange = () => this.refreshInputs();
      this.refreshInputs();
      return true;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      this.status = name === 'SecurityError' ? 'denied' : 'error';
      this.message =
        this.status === 'denied'
          ? '未获得 MIDI 设备访问权限，请在浏览器地址栏允许后重试。'
          : '无法初始化 MIDI 接口，请确认在 HTTPS 或本地环境下运行。';
      this.emitState();
      return false;
    }
  }

  private refreshInputs() {
    if (!this.access) return;
    const list: MidiDeviceInfo[] = [];

    this.access.inputs.forEach((input) => {
      list.push({
        id: input.id,
        name: input.name || '未命名 MIDI 键盘',
        manufacturer: input.manufacturer || '标准 MIDI 设备',
        state: input.state,
      });

      input.onmidimessage = (event) => {
        const data = event.data;
        if (!data || data.length < 2) return;
        const command = data[0] & 0xf0;
        const noteOrCc = data[1];
        const value = data.length > 2 ? data[2] : 0;
        const deviceName = input.name || 'MIDI 键盘';

        if (command === 0x90 && value > 0) {
          this.noteListeners.forEach((fn) =>
            fn({
              type: 'noteon',
              midi: noteOrCc,
              velocity: Math.max(0.15, value / 127),
              deviceName,
            })
          );
        } else if (command === 0x80 || (command === 0x90 && value === 0)) {
          this.noteListeners.forEach((fn) =>
            fn({
              type: 'noteoff',
              midi: noteOrCc,
              deviceName,
            })
          );
        } else if (command === 0xb0 && noteOrCc === 64) {
          this.noteListeners.forEach((fn) =>
            fn({
              type: 'sustain',
              sustainDown: value >= 64,
              deviceName,
            })
          );
        }
      };
    });

    this.devices = list;
    this.status = 'connected';
    this.message =
      list.length > 0
        ? `已连接 ${list.length} 台 MIDI 设备：${list.map((d) => d.name).join('、')}`
        : 'MIDI 接口已就绪，请通过 USB-MIDI 或蓝牙连接电子钢琴';
    this.emitState();
  }
}

export const midiController = new MidiController();
