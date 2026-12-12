// Each inset is a visible rectangle of the existing public hardware figure.
const photo = {
  cpu:[300,5,296,149], imu:[0,217,236,116],
  ppg:[302,367,295,145], side:[308,227,287,92]
};

export const overview = {
  category:'Wearable sensing', name:'Strength training wristband',
  description:'How hard was that last rep? This wristband uses motion and optical signals to count repetitions, measure tempo and estimate effort.'
};
export const parts = {
  cpu:{
    category:'On-device AI', name:'Luckfox Pico Zero', photo:photo.cpu,
    description:'This tiny computer runs the movement model on your wrist. It identifies the exercise and sends the results to the phone over Bluetooth.'
  },
  imu:{
    category:'Movement', name:'LSM9DS0 · IMU', photo:photo.imu,
    description:'This red board sits between the two larger boards. Acceleration and angular velocity reveal when a lift begins, reverses and ends.'
  },
  ppg:{
    category:'Optical sensing', name:'Five-wavelength PPG', photo:photo.ppg,
    description:'The center emitter faces your skin. Four photodiodes measure reflected light at five wavelengths. The system combines these signals with motion to estimate effort.'
  },
  lid:{
    category:'Enclosure', name:'Top cover',
    description:'The strap crosses the light-colored lid. Together, the lid and the 3D-printed enclosure measure 75.5 × 46.0 × 29.7 mm.'
  },
  base:{
    category:'Enclosure', name:'Lower housing',
    description:'The black housing holds the board stack above the wrist. The optical opening and internal supports are illustrated here. The battery position is not visible in the photos and is omitted.'
  },
  band:{
    category:'Wear', name:'Strap & keeper',
    description:'The black strap wraps over the lid and through a side keeper. This keeps the optical sensing surface against the wrist during exercise.'
  }
};
export const projections = {
  top:{...parts.cpu,category:'Board view · Top'},
  side:{category:'Board view · Side',name:'Board stack',photo:photo.side,
    description:'The black computer sits above the green board. Their pin headers leave room for a small red IMU on one side.'},
  bottom:{...parts.ppg,category:'Board view · Bottom'}
};
