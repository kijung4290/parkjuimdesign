// script.json의 장면별 내레이션을 ElevenLabs로 만들어 assets/voice/<장면id>.mp3에 저장한다.
// 키는 ELEVENLABS_API_KEY 환경 변수로만 받는다. 파일·저장소에 키를 넣지 않는다.
// node tts.mjs           → 음성이 없는 장면만 생성
// node tts.mjs --force   → 모든 장면 다시 생성
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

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
  console.log('saved', out);
}
console.log('npm run build로 장면 길이를 음성에 맞추세요.');
