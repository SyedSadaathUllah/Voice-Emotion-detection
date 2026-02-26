let mediaRecorder;
let audioChunks = [];
let isRecording = false;

const recordBtn = document.getElementById("recordBtn");
const voiceStatus = document.getElementById("voiceStatus");
const transcriptBox = document.getElementById("transcriptBox");

recordBtn.addEventListener("click", async () => {

  if (!isRecording) {
    // START RECORDING

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.start();
    isRecording = true;

    recordBtn.textContent = "Stop Recording";
    recordBtn.classList.remove("bg-green-600", "hover:bg-green-700");
    recordBtn.classList.add("bg-red-600", "hover:bg-red-700");

    voiceStatus.innerText = "Recording in progress...";

    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data);
    };

  } else {
    // STOP RECORDING

    mediaRecorder.stop();
    isRecording = false;

    recordBtn.textContent = "Start Recording";
    recordBtn.classList.remove("bg-red-600", "hover:bg-red-700");
    recordBtn.classList.add("bg-green-600", "hover:bg-green-700");

    voiceStatus.innerText = "Processing audio...";

    mediaRecorder.onstop = async () => {

      const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
      const formData = new FormData();
      formData.append("file", audioBlob, "recording.webm");

      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      const newEntry = document.createElement("div");
      newEntry.classList.add("bg-gray-700", "p-3", "rounded-lg");

      newEntry.innerHTML = `
        <p><strong>Text:</strong> ${data.transcription}</p>
        <p><strong>Emotion:</strong> ${data.emotion}</p>
        <p><strong>Confidence:</strong> ${(data.confidence * 100).toFixed(2)}%</p>
      `;

      transcriptBox.prepend(newEntry);
      voiceStatus.innerText = "Processing complete.";
    };
  }
});


// Manual text prediction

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