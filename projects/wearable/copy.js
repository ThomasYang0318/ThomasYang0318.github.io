// Only this article loads these strings. Reuse the dictionary used by the site switcher.
import { zhTW } from '../../data/zh-tw.js?v=20261208-island';
import { overview, parts, projections } from './parts.js';

Object.assign(zhTW,{
  'Smart Wearable Resistance Training System — Yang Chi Hung portfolio project.':'智慧穿戴式阻力訓練系統 — 楊啟宏的專案作品。',
  'Smart Wearable Resistance Training System — Yang Chi Hung':'智慧穿戴式阻力訓練系統 — 楊啟宏',
  'Skip to the research':'跳到研究內容',
  'Project index':'作品索引', 'Research':'研究內容', 'Demo ↗':'示範影片 ↗',
  'Interactive wearable':'智慧手環互動展示',
  'Assembled wristband with a black strap and white lid':'組合後的手環，黑色織帶跨過白色上蓋',
  'Exploded view of the wristband, case and three circuit boards':'手環織帶、外殼和三片電路板的爆炸圖',
  '3D wristband. Drag or press the arrow keys to rotate. Use plus and minus to zoom. Home resets the view.':'3D 手環。拖曳或用方向鍵旋轉，加減鍵縮放，Home 鍵返回爆炸圖。',
  'Strap':'織帶', 'Lid':'上蓋', 'Processor':'運算主板', 'Case':'底殼',
  'Wearable hardware photo':'手環電路板實物照', 'Prototype photo':'原型實拍',
  [overview.category]:'穿戴式感測', [overview.name]:'智慧重訓手環',
  [overview.description]:'最後一下有多吃力？這款手環結合動作與光學訊號，能辨識八種重訓動作、計算次數、分析節奏，並估計每一下的費力程度。',
  'Explore the parts':'探索零件', 'See the study ↓':'看研究內容 ↓', 'All parts':'回到爆炸圖',
  'Reconstructed from photos. Internal spacing and hidden details are approximate.':'依實物照片重建，層間距與遮蔽處為示意。',
  'Model controls':'模型操作', 'Assembled':'組合', 'Exploded':'爆炸圖', 'Explode the assembly':'調整手環拆解程度',
  'Zoom out':'縮小', 'Zoom in':'放大', 'Reset view':'重設視角',
  'Drag to rotate · Select a part':'拖曳旋轉 · 點選零件',
  'Static views · Select a view to compare photos.':'目前為靜態圖，可切換組合狀態或對照三視圖。',
  'Circuit board views':'電路板三視圖', 'Board views':'電路板三視圖', 'Top':'俯視', 'Side':'側視', 'Bottom':'底視',
  '↑ Back to the 3D model':'↑ 返回互動模型', 'Next part':'下一個零件', 'Next view':'下一個視角', 'Reassemble':'組裝手環',
  'On-device AI':'裝置端運算', 'Movement':'動作感測', 'Optical sensing':'光學感測', 'Enclosure':'機構設計',
  'Wear':'配戴方式', 'Top cover':'白色上蓋', 'Lower housing':'黑色底殼', 'Strap & keeper':'織帶與側扣',
  'Board view · Top':'電路板 · 俯視圖', 'Board view · Bottom':'電路板 · 底視圖', 'Board view · Side':'電路板 · 側視圖',
  'Board stack':'電路板堆疊', 'Five-wavelength PPG':'五波長 PPG', 'LSM9DS0 · IMU':'LSM9DS0 · IMU',
  [parts.cpu.description]:'這台微型電腦在手腕上執行動作辨識模型。它判斷你正在做哪一種訓練，再把結果透過藍牙送到手機。',
  [parts.imu.description]:'兩片大板之間的紅色小板會量測加速度與角速度。這些訊號能幫助模型找出每一下舉起、轉向與放下的時間點。',
  [parts.ppg.description]:'中央光源朝向皮膚，四周的四顆光電二極體接收五種波長的反射光。系統結合光學和動作訊號，估計每一下有多吃力。',
  [parts.lid.description]:'黑色織帶從上蓋中央跨過。這組 3D 列印外殼連同上蓋，外部尺寸為 75.5 × 46.0 × 29.7 mm。',
  [parts.base.description]:'黑色底殼承托電路板，讓光學模組朝向手腕。底部開窗與內部支撐以示意呈現。照片中看不到鋰電池位置，模型未繪出電池。',
  [parts.band.description]:'黑色織帶跨過上蓋，穿過側邊的固定扣，讓光學感測面在運動時貼近手腕。',
  [projections.side.description]:'黑色運算主板在上，綠色電路板在下。兩片板之間的接頭撐出一段空間，左側就能放進紅色 IMU 子板。'
});
