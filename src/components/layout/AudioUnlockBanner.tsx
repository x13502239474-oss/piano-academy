import React from 'react';
import { AlertTriangle, Volume2, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AudioUnlockBannerProps {
  prominent?: boolean;
}

export const AudioUnlockBanner: React.FC<AudioUnlockBannerProps> = ({ prominent = false }) => {
  const { audioState, unlockAudio, isOnline } = useApp();

  return (
    <>
      {!isOnline && (
        <div className="status-banner offline" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <WifiOff size={16} />
            <span>离线模式：已缓存的课程、乐理与钢琴音源可正常使用。</span>
          </div>
        </div>
      )}

      {audioState.status === 'error' && (
        <div className="status-banner offline" role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} />
            <span>{audioState.errorMessage || '音频引擎初始化失败，请点击重试'}</span>
          </div>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => void unlockAudio()}>
            重试
          </button>
        </div>
      )}

      {prominent && audioState.status === 'locked' && (
        <div className="status-banner audio" role="region" aria-label="启动钢琴音频引擎">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Volume2 size={18} color="#DFC28C" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>点击启动真实三角钢琴音源</div>
              <div style={{ fontSize: '0.74rem', color: '#B4B8C4' }}>
                适配 iOS Safari 音频策略，启动后自动加载本地 Salamander 采样
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-gold"
            onClick={() => void unlockAudio()}
            style={{ flexShrink: 0 }}
          >
            启动声音
          </button>
        </div>
      )}

      {prominent && audioState.status === 'loading' && (
        <div className="status-banner audio" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Volume2 size={16} color="#DFC28C" />
            <span style={{ fontSize: '0.82rem' }}>
              正在解码真实钢琴采样（已加载 {audioState.loadedCount}/{audioState.totalCount}，当前已可直接弹奏）
            </span>
          </div>
        </div>
      )}
    </>
  );
};
