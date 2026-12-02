/**
 * 폰 기울기·흔들기 센서 권한 (iPhone은 한 번 물어봐야 해요).
 * 캐리어 내부에서 물건이 기울기·흔들기에 반응하도록, 처음 로그인 버튼을 누를 때 한 번만 물어요.
 * 버튼을 누른 그 순간(사용자 동작)에만 물을 수 있어서 로그인 버튼에 붙였어요.
 */
type Asker = { requestPermission?: () => Promise<'granted' | 'denied'> }
export function askMotionOnce() {
  try {
    if (localStorage.getItem('pk-motion-asked')) return
    localStorage.setItem('pk-motion-asked', '1')
  } catch {
    /* 저장소가 막혀 있어도 물어보기는 해요 */
  }
  for (const E of [typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : null, typeof DeviceMotionEvent !== 'undefined' ? DeviceMotionEvent : null]) {
    const ask = (E as unknown as Asker | null)?.requestPermission
    if (ask) ask.call(E).catch(() => undefined)
  }
}
