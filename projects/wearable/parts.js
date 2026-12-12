export const overview = {
  category:'Wearable sensing', name:'Strength training wristband',
  description:'How hard was that last rep? This wristband uses motion and optical signals to count repetitions, measure tempo and estimate effort.'
};
export const parts = {
  cpu:{
    category:'On-device AI', name:'Luckfox Pico Zero',
    description:'This tiny computer runs the movement model on your wrist. It identifies the exercise and sends the results to the phone over Bluetooth.'
  },
  imu:{
    category:'Movement', name:'LSM9DS0 · IMU',
    description:'The red SparkFun SEN-12636 sits beside the battery. It measures acceleration and angular velocity to help identify when a lift starts, reverses and ends.'
  },
  ppg:{
    category:'Optical sensing', name:'Five-wavelength PPG',
    inspect:'Inspect optical module', back:'View full board',
    closeup:'U3 is a Marktech MTMD6788594SMT6. One package holds five emitters at 670, 770, 810, 850 and 950 nm. D1 to D4 are the four photodiodes around it.',
    description:'The central emitter sends five wavelengths of light toward the wrist. Four VEMD8082 photodiodes collect the reflections. The ADPD4101 reads their signals for effort estimation.'
  },
  battery:{
    category:'Power supply', name:'Lithium-ion battery',
    description:'The lithium-ion cell shares a layer with the IMU, filling the space between the custom PCB and the Luckfox board. Both boards draw power from the same cell.'
  },
  port:{
    category:'Connection', name:'USB-C power and data',
    inspect:'Check case opening', back:'View board connector',
    closeup:'Look through the opening to see the recessed USB-C socket. The plug body fits into the opening between the lid and the strap loop.',
    description:'This USB-C port supplies power to the Luckfox Pico Zero and transfers data. Charging the battery would require a separate charging circuit.'
  },
  switch:{
    category:'Power control', name:'0/1 rocker switch',
    description:'The rocker sits in the middle of the case wall next to the IMU. Press 1 on the model to turn it on or 0 to turn it off.'
  },
  lid:{
    category:'Enclosure', name:'Top cover',
    description:'The strap crosses the light-colored lid. Together, the lid and the 3D-printed enclosure measure 75.5 × 46.0 × 29.7 mm.'
  },
  base:{
    category:'Enclosure', name:'Lower housing',
    inspect:'Fit the sensor board', back:'Remove the board',
    closeup:'The board sits on four posts with equal gaps on opposite sides. The long black socket connects to the Luckfox board. The sensors face down toward the wrist.',
    description:'The green sensor board sits in the centre of the case. The optical window lines up with the emitter and four photodiodes. A loop on each side holds the strap.'
  },
  band:{
    category:'Wear', name:'Woven strap',
    description:'The black strap passes through both side loops and across the white lid to keep the optical sensors against the wrist during exercise.'
  }
};
export const projections = {
  top:{...parts.cpu,category:'Board view · Top'},
  side:{category:'Board view · Side',name:'Board stack',
    description:'The red IMU and silver battery sit side by side between the black Luckfox board and the green sensor PCB. The optical components face the wrist.'},
  bottom:{...parts.ppg,category:'Board view · Bottom'}
};
