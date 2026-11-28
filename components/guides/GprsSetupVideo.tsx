'use client';

import { useRef } from 'react';

const chapters = [
  { time: 0, label: '00:00 · SIM and network' },
  { time: 78.5, label: '01:18 · CIU power' },
  { time: 128.167, label: '02:08 · First checks' },
];

export function GprsSetupVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const pendingSeek = useRef<number | null>(null);
  function seek(time: number) {
    const player = video.current;
    if (!player) return;
    if (player.readyState >= 1) {
      player.currentTime = time;
    } else {
      pendingSeek.current = time;
      player.preload = 'metadata';
      player.load();
    }
    player.focus();
  }
  return <figure>
    <video
      ref={video}
      controls
      playsInline
      preload="none"
      poster="/media/ca168-cs23-sim-ciu-setup-poster.jpg"
      onLoadedMetadata={() => {
        if (pendingSeek.current !== null && video.current) {
          video.current.currentTime = pendingSeek.current;
          pendingSeek.current = null;
        }
      }}
      tabIndex={0}
      aria-label="CA168-CS23 SIM setup and CIU power demonstration"
      aria-describedby="gprs-video-description"
      className="aspect-video w-full rounded-xl bg-slate-950 shadow-sm"
      width={1280}
      height={720}
    >
      <source src="/media/ca168-cs23-sim-ciu-setup.mp4" type="video/mp4" />
      <track kind="captions" src="/media/ca168-cs23-sim-ciu-setup.vtt" srcLang="en" label="English" />
      Your browser does not support embedded video. <a href="/media/ca168-cs23-sim-ciu-setup.mp4">Download the setup video</a> or read the guide below.
    </video>
    <figcaption id="gprs-video-description" className="mt-4 text-sm leading-7 text-slate-600">
      English hardware demonstration, about 2 minutes 30 seconds, with narration and captions. It shows one CA168-CS23 module and CIU configuration; it does not demonstrate a completed field connection or physical recharge. The text below also covers connection checks and recharge verification.
    </figcaption>
    <div className="mt-4 flex flex-wrap gap-3" aria-label="Video chapters">
      {chapters.map(chapter => <button key={chapter.time} type="button" onClick={() => seek(chapter.time)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600">{chapter.label}</button>)}
    </div>
    <p className="mt-3 text-xs text-slate-500">Chapter buttons move the playhead; use the player’s Play control to start playback.</p>
  </figure>;
}
