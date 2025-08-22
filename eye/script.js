async function startVideo() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: {} });
  document.getElementById('video').srcObject = stream;
}

async function loadModels() {
  await faceapi.nets.tinyFaceDetector.loadFromUri('./models');
  await faceapi.nets.faceLandmark68Net.loadFromUri('./models');
}

function eyeAspectRatio(eye) {
  const vertical1 = Math.hypot(eye[1].x - eye[5].x, eye[1].y - eye[5].y);
  const vertical2 = Math.hypot(eye[2].x - eye[4].x, eye[2].y - eye[4].y);
  const horizontal = Math.hypot(eye[0].x - eye[3].x, eye[0].y - eye[3].y);
  return (vertical1 + vertical2) / (2.0 * horizontal);
}

async function detectBlink() {
  const video = document.getElementById('video');
  const alarm = new Audio('alarm.mp3');

  video.addEventListener('play', async () => {
    const options = new faceapi.TinyFaceDetectorOptions();
    while (true) {
      const result = await faceapi.detectSingleFace(video, options).withFaceLandmarks();
      if (result) {
        const leftEye = result.landmarks.getLeftEye();
        const rightEye = result.landmarks.getRightEye();
        const leftEAR = eyeAspectRatio(leftEye);
        const rightEAR = eyeAspectRatio(rightEye);

        if (leftEAR < 0.25 && rightEAR < 0.25) {
          alarm.play();
        }
      }
      await new Promise(r => setTimeout(r, 100));
    }
  });
}

loadModels().then(() => {
  startVideo();
  detectBlink();
});