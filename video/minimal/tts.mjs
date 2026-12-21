// script.json의 장면별 내레이션을 ElevenLabs로 만들어 assets/voice/<장면id>.mp3에 저장한다.
// 키는 ELEVENLABS_API_KEY 환경 변수로만 받는다. 파일·저장소에 키를 넣지 않는다.
// node tts.mjs           → 음성이 없는 장면만 생성
// node tts.mjs --force   → 모든 장면 다시 생성
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw Error('ELEVENLABS_API_KEY 환경 변수를 설정하세요.');
if (!existsSync('script.json')) throw Error('먼저 npm run build로 script.json을 만드세요.');
const script = JSON.parse(readFileSync('script.json', 'utf8').replace(/^\uFEFF/, ''));
// 기본 음성: 한국어 Anna Kim(공유 라이브러리), 영어 Rachel. ELEVENLABS_VOICE_ID로 바꿀 수 있다.
const voice = process.env.ELEVENLABS_VOICE_ID || (script.lang === 'ko' ? 'uyVNoMrnUku1dZyVEXwD' : '21m00Tcm4TlvDq8ikWAM');
const force = process.argv.includes('--force');
mkdirSync('assets/voice', { recursive: true });
const lines = script.scenes.map(s => s.narration || '');
for (const [i, s] of script.scenes.entries()) {
  const out = 'assets/voice/' + s.id + '.mp3';
  if (!s.narration || (existsSync(out) && !force)) continue;
  const res = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + voice + '?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      text: s.narration,
      model_id: 'eleven_multilingual_v2',
      language_code: script.lang,
      previous_text: lines[i - 1] || undefined,
      next_text: lines[i + 1] || undefined,
      voice_settings: { stability: 0.55, similarity_boost: 0.8, style: 0 },
    }),
  });
  if (!res.ok) throw Error(s.id + ' 음성 생성 실패: ' + res.status + ' ' + (await res.text()).slice(0, 200));
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  // 음성마다 크기가 달라(영어 음성은 약 9dB 작음) -16 LUFS로 맞춘다. FFmpeg가 없으면 원본을 둔다.
  try {
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', out, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', out + '.tmp.mp3']);
    renameSync(out + '.tmp.mp3', out);
  } catch {
    console.warn('FFmpeg가 없어 음량을 맞추지 않았습니다:', out);
  }
  console.log('saved', out);
}
console.log('npm run build로 장면 길이를 음성에 맞추세요.');
