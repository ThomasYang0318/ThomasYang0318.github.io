export const labels = {
  brand:['楊啓宏','Yang Chi Hung'],expertise:['專業領域','Expertise'],projects:['專案作品','Projects'],games:['小遊戲','Mini games'],cv:['履歷 ↗','CV ↗'],openMenu:['開啟導覽選單','Open navigation'],closeMenu:['關閉導覽選單','Close navigation'],slides:['原始簡報','Slides'],board:['互動麵包板','Breadboard'],photos:['實作紀錄','Build log'],
  lead:['按住右下角按鍵，放開看兩顆骰子的點數。點晶片看它的作用。','Hold the lower-right button to roll both dice. Select a chip to explore.'],
  photoLead:['從測試單一顯示器，到完成兩顆骰子的比較電路。','From the first test display to a working two-dice comparator.'],
  dipLead:['點藍色開關設定左上角的 A，再按右下角按鍵擲 B。','Select the blue switches to set A. Press the lower-right button to roll B.'],
  space:['空白鍵','Space'],source:['A 的輸入','Input A'],timers:['555 模擬','555 sim'],dip:['DIP 開關','DIP'],
  reset:['重設為簡報中的 2 和 6','Reset to 2 and 6 from the slides'],
  guide:['電路導覽','Circuit guide'],gallery:['實作紀錄','Build log'],modes:['骰子 A 的輸入方式','Input for die A'],
  hardware:['可操作的雙骰子麵包板','Interactive dice breadboard'],views:['切換展示內容','View'],
  prev:['上一項','Previous'],next:['下一項','Next'],nav:['主要導覽','Primary navigation'],roll:['擲雙骰','Roll both'],rollB:['擲 B','Roll B'],
  rolling:['擲骰中','Rolling'],light:['切換淺色模式','Use light mode'],dark:['切換深色模式','Use dark mode'],
  note:['依簡報第 33 頁重建。接線與時脈為示意，點選元件可查看相關線路。','Based on slide 33. Wiring and timing are illustrative. Select a component to trace its connections.'],
  photoNote:['圖片取自 Two Dices 專題簡報。','Images from the original Two Dices presentation.'],
  back:['返回作品集','Back to portfolio'],compare:['7485 大小比較器','7485 comparator'],clock:['骰子 B 的時脈','Clock for B'],encode:['CD4532 編碼器','CD4532 encoder'],
  input:['骰子 A 的輸入','Input for A'],valid:['排除 0 和 7','Valid values'],store:['4013 暫存點數','4013 memory'],display:['4511 七段顯示','4511 display'],
  locate:['標示元件','Labels'],
  zoomFit:['還原為 100%','Reset zoom to 100%'],zoomIn:['放大麵包板','Zoom in'],zoomOut:['縮小麵包板','Zoom out'],
  realTitle:['成品實拍 · 簡報第 33 頁','Prototype on slide 33'],camera:['看實拍','Photo'],closeReal:['關閉實拍','Close photo'],wires:['接線','Wires']
};
export function partNames(zh,state) {
  const of=(z,e)=>zh?z:e;
  const num=n=>n>=1&&n<=6?n:of('無效','invalid');
  const gates=of('排除 0 和 7 的邏輯閘','Validity gates');
  return {
    image:of('實拍三排麵包板，藍色開關位於上排中間，三盞紅燈在右上方，按鍵在右下方。','Three breadboard rows, blue switches at the top, three red LEDs at upper right, and a pushbutton at lower right.'),
    aDisplay:of('左上顯示器 A','Upper-left display A')+' · '+num(state.a), bDisplay:of('右側顯示器 B','Right display B')+' · '+state.b,
    lamps:of('比較指示燈','Result LEDs'),comparator:of('7485 大小比較器','7485 comparator'),
    aDriver:of('4511 解碼器 A','4511 decoder A'),bDriver:of('4511 解碼器 B','4511 decoder B'),
    clock:of('555 時脈','555 clock'),johnson:of('Johnson 計數器','Johnson counter'),encoder:of('CD4532 編碼級','CD4532 encoder stage'),
    check1:gates,check2:gates,check3:gates,check4:gates, memory2:of('4013 正反器（右）','4013 flip-flops (right)'), memory:of('4013 正反器','4013 flip-flops'),
    sampleClock:of('555 取樣時脈','555 sampling clock'),
    input:of('DIP 開關，設定 A','DIP switches, set A'),
    push:state.manual?of('右下按鍵，擲 B','Pushbutton, roll B'):of('右下按鍵，擲雙骰','Pushbutton, roll both'),
    dip4:of('開關 1 · 權重 4','Switch 1 · weight 4'),dip2:of('開關 2 · 權重 2','Switch 2 · weight 2'),dip1:of('開關 3 · 權重 1','Switch 3 · weight 1')
  };
}
export const photoText = [
  [
    ['成品的三盞指示燈','Three result LEDs'],
    ['左上顯示 2，右側顯示 6，最右邊的燈亮起。對照左側圖例，這一盞代表 A < B。互動版沿用這組點數，也用 A 和 B 標示這兩個位置。','The displays show 2 at the upper left and 6 on the right. The rightmost LED is lit. The slide labels it A < B, so the preview uses those two positions for A and B.'],
    ['我們三人一起完成這項數位邏輯專題。我負責電路設計、麵包板接線和測試除錯。','We built this as a team of three. I designed circuits, wired the breadboard, and tested and debugged it.'],'compare',33
  ],
  [
    ['右側的 Johnson 骰子','The Johnson die'],
    ['先看右下角的按鍵，再沿著黃線看右側的七段顯示器。按鍵控制取樣，顯示器留下這一次的點數。','The lower-right pushbutton controls sampling. The right-hand display holds the selected number.'],
    ['這張照片只拍到下方兩排。和成品對照，就能認出同一組跨過晶片的紅色跳線。','Only the bottom two rows are in view. The red jumpers crossing the chips are also visible in the final build.'],'clock',22
  ],
  [
    ['點數怎麼傳到顯示器？','From pulse to display'],
    ['順著紅框看，555 驅動 Johnson 計數器，接著編碼、排除無效值、保存三個位元，最後才把點數送到七段顯示器。','The five boxes trace counting, encoding, validity gates, storage of three bits, and the seven-segment display.'],
    ['我們先用 CircuitJS1 檢查訊號，再把元件接到麵包板。','We checked the signals in CircuitJS1 before wiring the physical circuit.'],'encode',7
  ],
  [
    ['三組 555 的調校','Tuning three timers'],
    ['左下角三組 555 各自產生一個位元。電容實際值有差異，讓變化速度有時太慢，有時又快到看不清。','Each of the three timers at the bottom left produces one bit. Capacitor variation made some changes too slow and others too fast to see.'],
    ['簡報提出用可變電阻微調頻率。另一種做法是改用 DIP 開關，直接指定點數來測試比較器。','We proposed a variable resistor for finer adjustment. DIP switches also let us test the comparator with a known value.'],'input',24
  ],
  [
    ['左上角的 DIP 開關','Setting A with DIP switches'],
    ['影片裡，手指撥動藍色開關，左上角的顯示器跟著變化。開關撥到 ON 代表 1，另一側代表 0。','In the video, the upper-left number changes as the blue switches are moved. ON represents 1 and the other position represents 0.'],
    ['互動版用前三個開關示範 4、2、1 三種權重。只開中間那一個就是 010，和第 33 頁的 2 點相同。','The preview assigns weights 4, 2 and 1 to the first three switches. Turning on just the middle one gives 010, the 2 on slide 33.'],'input',29
  ],
  [
    ['測試三位元編碼','Testing the encoder'],
    ['第 14 頁還看得到黑色底座和左邊的接線端子。這一版只有右上角一個顯示器，畫面中的 0 是測試編碼時的讀值。','The black base and terminals are visible at the left. At this stage a single display at the upper right reads 0 during the encoder test.'],
    ['先確認三個位元可以表示 0 到 7，再接上判斷電路，讓骰子只留下 1 到 6。','Testing the full range of 0–7 comes first. The next stage filters the codes to the six faces.'],'encode',14
  ],
  [
    ['把點數限制在 1 到 6','Keeping values from 1 to 6'],
    ['比起第 14 頁，這時多了跨過板面的黃色跳線。畫面右上方顯示 6，左側電路圖標出了判斷 0 和 7 的位置。','Compared with slide 14, more yellow jumpers now cross the board. The readout shows 6 and the schematic marks the validity test.'],
    ['在互動版選 000 或 111，可以看出這兩組輸入為什麼不能當成骰子點數。','Try 000 and 111 on the interactive board to see why both codes fall outside the range.'],'valid',17
  ],
  [
    ['按鍵與取樣時脈','Button and sample clock'],
    ['照片右下角是黑色按鍵。計數器持續變化，按鍵控制取樣，4013 正反器把取到的三個位元保留下來。','Look for the black button at the lower right. It controls sampling while the counter runs. The 4013 flip-flops hold three bits.'],
    ['一個正反器記住一個位元，因此要用三個正反器來記住一顆骰子的點數。','Each flip-flop stores one bit, so storing a roll takes three of them.'],'store',19
  ],
  [
    ['從位元到七段顯示','From bits to segments'],
    ['右圖的 a 到 g 分別對應七段顯示器的一段。4511 接收輸入，再決定哪些段要亮起。','Each letter from a to g names one segment. The 4511 decodes the input and drives the corresponding segments.'],
    ['挑選左上或右側的顯示器，再換一個點數，就能看到亮起的區段跟著改變。','Select either display and change the value to see which segments light up.'],'display',21
  ],
  [
    ['7485 的三路輸出','Three comparator outputs'],
    ['兩組點數各用三個位元送進 7485，第四個位元補 0。三路輸出分別代表大於、等於和小於。','The 7485 receives three bits per die, with a zero in the fourth position. Its outputs represent greater than, equal to and less than.'],
    ['看第 33 頁的成品，就能把這三種結果和右上方的三盞紅燈一一對上。','Slide 33 maps these results to the three red LEDs on the finished board.'],'compare',31
  ]
];
photoText.sort((a,b)=>a[4]-b[4]);
