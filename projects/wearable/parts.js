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
    closeup:'U3 is a Marktech MTMD6788594SMT6. One package holds five emitters at 670, 770, 810, 850 and 950 nm. D1 to D4 are the four photodiodes around it.',
    description:'The central emitter sends five wavelengths of light toward the wrist. Four VEMD8082 photodiodes collect the reflections. The ADPD4101 reads their signals for effort estimation.'
  },
  battery:{
    category:'Power supply', name:'Lithium-ion battery',
    description:'The lithium-ion cell shares a layer with the IMU, filling the space between the custom PCB and the Luckfox board. Both boards draw power from the same cell.'
  },
  port:{
    category:'Charging', name:'USB-C charging port',
    description:'The USB-C connector sits on the edge of the Luckfox Pico Zero. The opening in the case lines up with the connector so you can charge the wristband with the lid in place.'
  },
  switch:{
    category:'Power control', name:'Slide switch',
    description:'The slide switch is mounted on the IMU end of the case. Select the switch in the 3D view to try both positions.'
  },
  lid:{
    category:'Enclosure', name:'Top cover',
    description:'The strap crosses the light-colored lid. Together, the lid and the 3D-printed enclosure measure 75.5 × 46.0 × 29.7 mm.'
  },
  base:{
    category:'Enclosure', name:'Lower housing',
    description:'The black housing holds the board stack above the wrist. The optical opening and internal supports are illustrated here.'
  },
  band:{
    category:'Wear', name:'Strap & keeper',
    description:'The black strap wraps over the lid and through a side keeper. This keeps the optical sensing surface against the wrist during exercise.'
  }
};
export const projections = {
  top:{...parts.cpu,category:'Board view · Top'},
  side:{category:'Board view · Side',name:'Board stack',
    description:'The red IMU and silver battery sit side by side between the black Luckfox board and the green sensor PCB. The optical components face the wrist.'},
  bottom:{...parts.ppg,category:'Board view · Bottom'}
};
