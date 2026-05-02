import { useEffect, useRef, useState } from 'react'
import './App.css'
import videosource from "./assets/AsmanKoChukarDekha.mp4"
import hindisubtitle from "./assets/hindi.vtt"
import englishsubtitle from "./assets/english.vtt"

const rows = 16;
const cols = 17;
const totalFrames = 262;

const frameWidth = 120;
const frameHeight = 70;

function App() {
  const videoRef = useRef(null);
  const menuRef = useRef(null)
  const [hoverX, setHoverX] = useState(0);
  const [hoverPercent, setHoverPercent] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [bgPos, setBgPos] = useState({ x: 0, y: 0 })
  const [hoverTime, setHoverTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playBackRate, setPlayBackRate] = useState(1);
  const [showMenu, setShowMenu] = useState(false);
  const [selectedCaption, setSelectedCaption] = useState("hi");

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, x / rect.width));
    const duration = videoRef.current?.duration || 0;

    const time = percent * duration;
    setHoverTime(time);
    const frameIndex = Math.min(
      totalFrames - 1,
      Math.floor(percent * totalFrames)
    );

    const row = Math.floor(frameIndex / cols);
    const column = frameIndex % cols;

    const bgx = -(column * frameWidth);
    const bgy = -(row * frameHeight);

    setHoverX(x);
    setBgPos({ x: bgx, y: bgy });
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const percent = (video.currentTime / video.duration) * 100;
    setProgress(percent);

  }

  const handleseek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = x / rect.width;

    const video = videoRef.current;
    video.currentTime = percent * video.duration;
  }

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  const toggleMute = () => {
    const video = videoRef.current;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  const handleVolumeChange = (e) => {
    const vol = e.target.value;
    videoRef.current.volume = vol;
    setVolume(vol);
  }

  const changePlaybackRate = (rate) => {
    videoRef.current.playbackRate = rate;
    setPlayBackRate(rate);
    setShowMenu(false);

  }

  const handleFullscreen = async () => {
    const player = videoRef.current.parentElement;

    if (!document.fullscreenElement) {
      await player.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }

  const setCaption = (lang) => {
    const video = videoRef.current;
    if (!video) return;

    const tracks = video.textTracks;

    for (let i = 0; i < tracks.length; i++) {
      tracks[i].mode = "disabled";
    }

    if (lang != "off") {
      for (let i = 0; i < tracks.length; i++) {
        if (tracks[i].language === lang) {
          tracks[i].mode = "showing";
        }
      }
    }

    setSelectedCaption(lang);
    setShowMenu(false)
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => { document.removeEventListener('mousedown', handleClickOutside) }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      const video = videoRef.current;
      if (!video) return;

      switch (e.code) {
        case "Space":
          e.preventDefault();
          togglePlay();
          break

        case "ArrowUp":
          e.preventDefault();
          const volUp = Math.min(1, video.volume + 0.1);
          video.volume = volUp;
          setVolume(volUp)
          break;

        case "ArrowDown":
          e.preventDefault();
          const volDown = Math.max(0, video.volume - 0.1);
          video.volume = volDown;
          setVolume(volDown);
          break;

        case "ArrowLeft":
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;

        case "ArrowRight":
          video.currentTime = Math.min(
            video.currentTime + 10,
            video.duration
          );
          break;

        case "KeyF":
          e.preventDefault();
          handleFullscreen();
          break;
      }


    }
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [])

  return (
    <div className='page-container'>
      <video
        ref={videoRef}
        src="https://ik.imagekit.io/249tw6piy/React%20Video%20Player/AsmanKoChukarDekha.mp4"
        // controls
        className='video'
        onTimeUpdate={handleTimeUpdate}
        poster='https://ik.imagekit.io/249tw6piy/React%20Video%20Player/AsmanKoChukarDekha.mp4/ik-thumbnail.jpg?tr=so-218'
      >
        <track
          kind='subtitles'
          src={hindisubtitle}
          default
          srcLang='hi'
          label='Hindi'
        />

        <track
          kind="subtitles"
          src={englishsubtitle}
          srcLang='en'
          label="English"
        />
      </video>

      <div className='controlor-container'>
        <div className='controls'>

          <div className='left-conatiner'>
            <button onClick={togglePlay}>
              {isPlaying ? "⏸" : "▶"}
            </button>

            <div>
              {formatTime(videoRef.current?.currentTime || 0) || 0} /
              {formatTime(videoRef.current?.duration || 0) || 0}
            </div>
          </div>


          <div className='right-container'>
            <div>
              <button onClick={toggleMute}>
                {isMuted ? "🔇" : "🔊"}
              </button>
            </div>

            <input
              type='range'
              min={0}
              max={1}
              value={volume}
              onChange={handleVolumeChange}
              step={0.1}
            />

            <div>
              <button onClick={handleFullscreen}>⛶</button>
            </div>

            <div className='kebab-container'>
              <button onClick={() => setShowMenu(!showMenu)}>⋮</button>
              {showMenu && (
                <div className="speed-menu" ref={menuRef}>
                  <div className="menu-title">Speed</div>
                  <div onClick={() => changePlaybackRate(0.5)} className="menu-item">0.5x</div>
                  <div onClick={() => changePlaybackRate(1)} className="menu-item">1x</div>
                  <div onClick={() => changePlaybackRate(1.5)} className="menu-item">1.5x</div>
                  <div onClick={() => changePlaybackRate(2)} className="menu-item">2x</div>

                  <div className="menu-title">Captions</div>
                  <div onClick={() => setCaption("off")} className="menu-item">Off</div>
                  <div onClick={() => setCaption("hi")} className="menu-item">Hindi</div>
                  <div onClick={() => setCaption("en")} className="menu-item">English</div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className='time-line'
          onClick={handleseek}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setShowPreview(true)}
          onMouseLeave={() => setShowPreview(false)}
        >
          {/* <div className='debug'>{hoverPercent.toFixed(2)}</div> */}
          <div className='progress-bar' style={{ width: `${progress}%` }} />
          {showPreview && (<div className='preview-box' style={{ left: hoverX, backgroundPosition: `${bgPos.x}px ${bgPos.y}px` }}>
            <div className="time-label">
              {formatTime(hoverTime)}
            </div>
          </div>)}
        </div>
      </div>
    </div>
  )
}

export default App
