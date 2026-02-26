let mediaRecorder;
let audioChunks = [];

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const voiceStatus = document.getElementById("voiceStatus");
const transcriptBox = document.getElementById("transcriptBox");

startBtn.addEventListener("click", async () => {

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  mediaRecorder = new MediaRecorder(stream);
  audioChunks = [];

  mediaRecorder.start();
  voiceStatus.innerText = "Recording...";

  mediaRecorder.ondataavailable = (event) => {
    audioChunks.push(event.data);
  };
});

stopBtn.addEventListener("click", async () => {

  mediaRecorder.stop();
  voiceStatus.innerText = "Processing...";

  mediaRecorder.onstop = async () => {

    const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.webm");

    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    // Add to transcript history
    const newEntry = document.createElement("div");
    newEntry.classList.add("bg-gray-700", "p-2", "rounded-lg");

    newEntry.innerHTML = `
      <p><strong>Text:</strong> ${data.transcription}</p>
      <p><strong>Emotion:</strong> ${data.emotion}</p>
      <p><strong>Confidence:</strong> ${(data.confidence * 100).toFixed(2)}%</p>
    `;

    transcriptBox.prepend(newEntry);

    voiceStatus.innerText = "Done";
  };
});


// ================= MANUAL TEXT PREDICTION =================

const predictTextBtn = document.getElementById("predictTextBtn");
const manualText = document.getElementById("manualText");
const textResult = document.getElementById("textResult");
const textEmotion = document.getElementById("textEmotion");
const textConfidence = document.getElementById("textConfidence");

predictTextBtn.addEventListener("click", async () => {

  const text = manualText.value.trim();

  if (!text) return;

  const response = await fetch("http://127.0.0.1:8000/predict-text", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text: text })
  });

  const data = await response.json();

  textEmotion.innerText = data.emotion;
  textConfidence.innerText = (data.confidence * 100).toFixed(2) + "%";

  textResult.classList.remove("hidden");
});