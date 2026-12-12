// The order follows the teardown from the strap to the skin-facing enclosure.
// Product links identify the hardware documented in the study.
export const overview = {
  category:'Inside the prototype', name:'Strength training wristband',
  description:'One strap holds two stacked boards against the wrist. Select a part to see how it fits, what it does and which components we used.'
};
export const parts = {
  band:{
    category:'Wear', name:'Woven strap',
    inspect:'Wrap into a loop', back:'Unfasten the strap',
    description:'One continuous strip of black webbing passes through both side loops and across the white lid. The ends meet under the wrist.',
    closeup:'The loop holds the optical window against the back of the wrist as you lift. Unfasten the ends to see the full length of the strap.'
  },
  lid:{
    category:'Enclosure', name:'Top cover',
    description:'The white lid closes the 3D-printed case over the processor. The assembled device measures 75.5 × 46.0 × 29.7 mm and sits on the back of the wrist.'
  },
  cpu:{
    category:'On-device AI', name:'Luckfox Pico Zero',
    description:'The top board runs Linux. It processes synchronized motion and optical signals, extracts features and runs the models locally. It sends the results to a phone over Bluetooth.',
    sources:[
      ['Luckfox Technology','Pico Zero','https://www.luckfox.com/luckfox-pico-zero']
    ]
  },
  imu:{
    category:'Movement', name:'Nine-axis IMU',
    description:'The red SparkFun module sits on the upper face of the custom board, beside the battery. Its LSM9DS0 measures acceleration, angular velocity and magnetic field on three axes each. The motion model uses the first six channels to track each lift and return.',
    sources:[
      ['SparkFun Electronics','SEN-12636','https://learn.sparkfun.com/tutorials/lsm9ds0-hookup-guide/all.pdf#page=2'],
      ['STMicroelectronics','LSM9DS0','https://www.st.com/en/mems-and-sensors/lsm9ds0.html']
    ]
  },
  battery:{
    category:'Power supply', name:'Lithium-ion battery',
    description:'The cell fits beside the red IMU in the gap between the processor and the custom board. Sharing this space keeps the battery inside the board stack and leaves the underside clear for optical sensing.'
  },
  ppg:{
    category:'Optical sensing', name:'Five-wavelength PPG',
    inspect:'Inspect optical module', back:'View full board',
    description:'Our double-sided board carries the IMU on top and the optical module and voltage regulator underneath. Four photodiodes collect light reflected from the wrist. The ADPD4101 drives the emitters in sequence, then amplifies, filters and digitizes the signals.',
    closeup:'U3 combines red light at 670 nm with near-infrared light at 770, 810, 850 and 950 nm. Each of the four photodiodes D1–D4 sits about 6.5 mm from the source, measured center to center.',
    sources:[
      ['Marktech Optoelectronics','MTMD6788594SMT6','https://specs.marktechopto.com/pdf/products/datasheet/MTMD6788594SMT6.pdf'],
      ['Vishay','VEMD8082 × 4','https://www.vishay.com/en/product/80381/'],
      ['Analog Devices','ADPD4101','https://www.analog.com/en/products/adpd4101.html']
    ]
  },
  base:{
    category:'Enclosure', name:'Lower housing',
    inspect:'Fit the sensor board', back:'Remove the board',
    description:'Two wing-shaped loops guide the strap along the long sides. The 0/1 rocker stays fixed in the middle of the short wall nearest the IMU. The opening in the floor lines up with the optical module.',
    closeup:'The green board sits centrally on four supports. The black header connects to the processor above. The optical window is offset to match the light source and four photodiodes below.'
  }
};
export const projections = {
  top:{...parts.cpu,category:'Board view · Top'},
  side:{category:'Board view · Side',name:'Board stack',
    description:'The red IMU and silver battery sit side by side between the black processor board and the green sensor board. The optical components face the wrist.'},
  bottom:{...parts.ppg,category:'Board view · Bottom'}
};
