import { useRuntimeMedia } from '../platform/runtimeMedia'
import { useEffect, useRef, useState } from 'react'
import { recoveredAudio } from '../game/chapter2ContentRegistry'
import { useGameStore } from '../game/store'
import './recovered-audio.css'

function timeLabel(seconds: number) {
  return '0:' + Math.floor(seconds).toString().padStart(2, '0')
}

export function RecoveredAudioPlayer() {
  const source=useRuntimeMedia(recoveredAudio.src)
  const savedPosition = useGameStore(s => s.save.chapter2Finale?.audioSeconds ?? 0)
  const act = useGameStore(s => s.chapter2FinaleAction)
  const audio = useRef<HTMLAudioElement>(null)
  const initialPosition = useRef(savedPosition)
  const [position, setPosition] = useState(savedPosition)
  const [duration, setDuration] = useState(recoveredAudio.duration)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const positionRef = useRef(savedPosition)
  const persist = (seconds: number) => act({type:'seek',seconds:Math.round(seconds*100)/100})

  useEffect(() => {
    const element = audio.current
    const checkpoint = () => act({type:'seek',seconds:Math.round(positionRef.current*100)/100})
    const pauseOverlap = (event: Event) => {
      if (event.target === element) {
        for (const other of document.querySelectorAll('audio, video')) {
          if (other !== element && other instanceof HTMLMediaElement && !other.paused) other.pause()
        }
      } else if (event.target instanceof HTMLMediaElement) element?.pause()
    }
    const onHide = () => { element?.pause(); checkpoint() }
    document.addEventListener('play', pauseOverlap, true)
    window.addEventListener('pagehide', onHide)
    return () => {
      document.removeEventListener('play', pauseOverlap, true)
      window.removeEventListener('pagehide', onHide)
      element?.pause()
      checkpoint()
    }
  }, [act])

  const update = (seconds: number, force = false) => {
    positionRef.current = seconds
    setPosition(seconds)
    if (force || Math.floor(seconds) !== Math.floor(savedPosition)) persist(seconds)
  }

  const start = (replay = false) => {
    const element = audio.current
    if (!element) return
    if (replay || element.ended) element.currentTime = 0
    void element.play().catch(() => setFailed(true))
  }

  const cue = recoveredAudio.cues.findLast(({at}) => at <= position)
  return <div className="trace-audio">
    <strong>Partially Recovered</strong>
    <audio ref={audio} src={source} preload="metadata"
      onLoadedMetadata={event => {
        const element = event.currentTarget
        element.currentTime = Math.min(initialPosition.current, element.duration)
        setDuration(element.duration)
        setReady(true)
      }}
      onTimeUpdate={event => update(event.currentTarget.currentTime)}
      onSeeked={event => update(event.currentTarget.currentTime,true)}
      onPlaying={() => { setFailed(false); setPlaying(true); act({type:'read-audio'}) }}
      onPause={event => { setPlaying(false); update(event.currentTarget.currentTime,true) }}
      onEnded={event => { setPlaying(false); update(event.currentTarget.currentTime,true) }}
      onError={() => setFailed(true)}
    />
    <div className="trace-audio-wave" role="img" aria-label="Recorded audio waveform. The highlighted range is unrecoverable.">
      {recoveredAudio.peaks.map((peak, index) => {
        const time = (index + .5) / recoveredAudio.peaks.length * duration
        return <span key={index} className={time >= recoveredAudio.damaged.start && time < recoveredAudio.damaged.end ? 'damaged' : undefined}
          style={{height: Math.max(6,peak) + '%', opacity: time <= position ? 1 : .55}}/>
      })}
    </div>
    <small className="trace-corruption">Corrupted segment</small>
    <input aria-label="Playback position" type="range" min={0} max={duration} step="any" value={Math.min(position,duration)} disabled={!ready}
      onChange={event => {
        const seconds = Number(event.currentTarget.value)
        if (audio.current) audio.current.currentTime = seconds
        update(seconds,true)
      }}/>
    <div className="trace-audio-times"><span>{timeLabel(position)}</span><span>{timeLabel(duration)}</span></div>
    <div className="trace-audio-caption" aria-live="polite">
      {cue?.speaker && <strong>{cue.speaker}</strong>}
      <p>{cue?.text}</p>
    </div>
    {failed && <p role="alert">Unable to play the recording. The transcript is available below.</p>}
    <div className="trace-audio-controls">
      <button className="trace-action" disabled={!ready} onClick={() => playing ? audio.current?.pause() : start()}>{playing ? 'Pause recording' : 'Play recording'}</button>
      <button className="trace-action" disabled={!ready} onClick={() => start(true)}>Replay from start</button>
    </div>
    <details onToggle={event => { if (event.currentTarget.open) act({type:'read-audio'}) }}>
      <summary>Full transcript</summary>
      <ol>{recoveredAudio.cues.map(({at,speaker,text}) => <li key={at}>{speaker && <strong>{speaker} </strong>}{text}</li>)}</ol>
    </details>
  </div>
}
