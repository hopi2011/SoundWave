import React, { useState, useEffect, useRef } from 'react';
import axios from "axios"; // Для стандартных запросов

const API_URL = 'http://localhost:5000/api'; // Замени на свой актуальный URL

export default function App() {
  const [user, setUser] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef(null);

  // Инициализация Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      const tgUser = tg.initDataUnsafe?.user || { id: 12345, first_name: 'Кирилл' };
      setUser(tgUser);
      fetchTracks(tgUser.id);
    }
  }, []);

  const fetchTracks = async (userId) => {
    try {
      const res = await axios.get(`${API_URL}/tracks/${userId}`);
      setTracks(res.data);
      if (res.data.length > 0) {
        setCurrentTrack(res.data[0]);
      }
    } catch (err) {
      console.error('Ошибка при загрузке медиатеки:', err);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTrackSelect = (track) => {
    setCurrentTrack(track);
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.load();
    }
  };

  const handleTimeUpdate = () => {
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  const handleRewind = (e) => {
    const newTime = parseFloat(e.target.value);
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="app-container">
      
      {/* ВЕРХНЯЯ ПАНЕЛЬ (HEADER) */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-logo">⚡</div>
          <div>
            <h1 className="brand-title">SoundWave AI</h1>
            <p className="brand-subtitle">Карманная аудио-студия</p>
          </div>
        </div>
        <div className="user-badge">
          👤 {user?.first_name || 'Инкогнито'}
        </div>
      </header>

      {/* ОСНОВНОЙ ЭКРАН (MAIN) */}
      <main className="app-main">
        {currentTrack ? (
          <>
            {/* ГЛАВНАЯ ОБЛОЖКА И НАЗВАНИЕ */}
            <div className="player-hero">
              <div className="album-art-wrapper">
                <div className="album-art">
                  <span>🎧</span>
                  {isPlaying && (
                    <div className="wave-container">
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                      <div className="wave-bar"></div>
                    </div>
                  )}
                </div>
              </div>
              <h2 className="track-title">{currentTrack.title}</h2>
              <p className="track-category">ИИ-Диалог</p>
            </div>

            {/* ТЕКСТОВАЯ РАСШИФРОВКА КАНАЛА */}
            <div>
              <h3 className="section-title">Содержимое выпуска</h3>
              <div className="transcript-box">
                {currentTrack.script?.map((line, idx) => (
                  <div 
                    key={idx} 
                    className={`dialog-bubble ${line.speaker === 'Ведущий 1' ? 'bubble-host1' : 'bubble-host2'}`}
                  >
                    <span className="speaker-name">{line.speaker}</span>
                    <p>{line.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📥</div>
            <p className="empty-text">У вас пока нет подкастов.</p>
            <p className="empty-subtext">Отправьте конспект или статью боту для генерации.</p>
          </div>
        )}

        {/* ИСТОРИЯ ЗАПИСЕЙ */}
        {tracks.length > 1 && (
          <div>
            <h3 className="section-title">Ваша медиатека</h3>
            <div className="tracks-list">
              {tracks.map((track) => {
                const isSelected = currentTrack?._id === track._id;
                return (
                  <button 
                    key={track._id} 
                    onClick={() => handleTrackSelect(track)}
                    className={`track-item-btn ${isSelected ? 'active' : ''}`}
                  >
                    <div className="track-item-title-block">
                      <span>{isSelected && isPlaying ? '🔊' : '🎵'}</span>
                      <span style={{ fontWeight: isSelected ? '600' : '400' }}>{track.title}</span>
                    </div>
                    <span className="track-item-format">MP3</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* НИЖНИЙ ПЛЕЕР (SPOTIFY STYLE) */}
      {currentTrack && (
        <div className="bottom-player">
          <audio 
            ref={audioRef} 
            src={currentTrack.audioUrl} 
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
          />

          <div className="player-controls-row">
            <div className="player-info">
              <h4>{currentTrack.title}</h4>
              <p className="player-status">
                <span className="status-dot"></span> 
                В эфире SoundWave AI
              </p>
            </div>
            
            <button onClick={togglePlay} className="play-btn">
              {isPlaying ? '⏸' : '▶️'}
            </button>
          </div>

          {/* ПОЛЗУНОК ВРЕМЕНИ */}
          <div className="timeline-container">
            <input 
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleRewind}
              className="timeline-slider"
            />
            <div className="time-labels">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}