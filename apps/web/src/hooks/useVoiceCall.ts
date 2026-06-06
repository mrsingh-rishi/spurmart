'use client';

import { useState, useRef, useCallback } from 'react';

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

// getUserMedia with a timeout so it doesn't hang forever
async function getMicWithTimeout(ms = 10000): Promise<MediaStream> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Microphone access timed out. Please allow microphone and try again.')), ms);
    navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => {
      clearTimeout(timer);
      resolve(s);
    }).catch((err: Error) => {
      clearTimeout(timer);
      const msg =
        err.name === 'NotAllowedError' ? 'Microphone permission denied. Please allow microphone access.' :
        err.name === 'NotFoundError'   ? 'No microphone found on this device.' :
        `Microphone error: ${err.message}`;
      reject(new Error(msg));
    });
  });
}

export function useVoiceCall(sessionId?: string | null) {
  const [state, setState] = useState<VoiceState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedRef = useRef(false); // prevent React StrictMode double-invoke

  const startCall = useCallback(async () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setState('connecting');
    setErrorMsg(null);

    try {
      // 1. Get LiveKit room info + model from backend
      const tokenRes = await fetch(`${API_URL}/voice/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const { model } = await tokenRes.json() as { model: string; livekitToken: string | null };

      // 2. Request microphone (with timeout)
      const stream = await getMicWithTimeout(10000);
      streamRef.current = stream;

      // 3. Create WebRTC peer connection
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // 4. Play AI audio
      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioElRef.current = audioEl;
      pc.ontrack = (e) => { audioEl.srcObject = e.streams[0]; };

      // 5. Add mic track
      stream.getAudioTracks().forEach((t) => pc.addTrack(t, stream));

      // 6. Data channel for OpenAI Realtime events
      const dc = pc.createDataChannel('oai-events');
      dcRef.current = dc;
      dc.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data as string);
          if (event.type === 'response.audio.delta') setState('speaking');
          else if (event.type === 'response.audio.done' || event.type === 'response.done') setState('listening');
          else if (event.type === 'input_audio_buffer.speech_started') setState('listening');
          else if (event.type === 'error') {
            setErrorMsg(event.error?.message ?? 'Voice error');
            setState('error');
          }
        } catch {}
      };
      dc.onopen = () => {
        // Send session instructions to Sage
        dc.send(JSON.stringify({
          type: 'session.update',
          session: {
            instructions: `You are Sage, SpurMart's AI voice support agent. Answer only about store policies: shipping (India 3-5 days, USA 7-12 days, free above INR 999 India only), returns (30 days, unused), refunds (5-7 business days), payments (UPI, cards, Razorpay, Stripe, COD India only), order changes (within 2 hours). Be concise, under 40 words. No emojis.`,
            turn_detection: { type: 'server_vad', silence_duration_ms: 500 },
            voice: 'alloy',
          },
        }));
      };

      // 7. Create SDP offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // 8. Backend proxies SDP to OpenAI (keeps API key server-side)
      //    After this, audio flows DIRECTLY: browser ↔ OpenAI
      const sdpRes = await fetch(`${API_URL}/voice/sdp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sdpOffer: offer.sdp, model }),
      });

      if (!sdpRes.ok) {
        const err = await sdpRes.json() as { error: string };
        throw new Error(err.error ?? 'Voice connection failed');
      }

      const { sdpAnswer } = await sdpRes.json() as { sdpAnswer: string };
      await pc.setRemoteDescription({ type: 'answer', sdp: sdpAnswer });

      setState('listening');
    } catch (err) {
      startedRef.current = false;
      const msg = err instanceof Error ? err.message : 'Voice call failed';
      setErrorMsg(msg);
      setState('error');
      cleanup();
    }
  }, [sessionId]);

  const toggleMute = useCallback(() => {
    streamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !t.enabled; });
    setIsMuted((m) => !m);
  }, []);

  const cleanup = useCallback(() => {
    startedRef.current = false;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    if (audioElRef.current) audioElRef.current.srcObject = null;
    pcRef.current = null;
    audioElRef.current = null;
    dcRef.current = null;
    streamRef.current = null;
    setIsMuted(false);
  }, []);

  const endCall = useCallback(() => {
    cleanup();
    setState('idle');
    setErrorMsg(null);
  }, [cleanup]);

  return { state, errorMsg, isMuted, startCall, endCall, toggleMute };
}
