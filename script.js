var slider = document.getElementById("moisture");
var plant = document.getElementById("plant");
var mood = document.getElementById("mood");
var message = document.getElementById("plant-message");
var sensorButton = document.getElementById("sensor-button");
var sensorStatus = document.getElementById("sensor-status");

var channelId = "";
var readKey = "";

var sampleData = [62, 35, 18, 90, 70];
var sampleNumber = 0;
var timer = null;

function updatePlant() {
  document.getElementById("level").textContent = "Moisture: " + slider.value + "%";
  if (slider.value < 30) {
    plant.textContent = "🥀";
    mood.textContent = "Mood: Thirsty 😫";
    message.textContent = "Remember me? Dry. Crispy. Forgotten.";
  } else if (slider.value > 80) {
    plant.textContent = "💦";
    mood.textContent = "Mood: Soggy 🥴";
    message.textContent = "I asked for a drink, not a swimming pool.";
  } else {
    plant.textContent = "🪴";
    mood.textContent = "Mood: Happy 😊";
    message.textContent = "I’m fine. Don’t make it weird.";
  }
}

function showReading(value, source) {
  slider.value = value;
  updatePlant();
  sensorStatus.textContent = source + ": " + slider.value + "% moisture";
}

function showSample() {
  showReading(sampleData[sampleNumber], "Sample data");
  sampleNumber = (sampleNumber + 1) % sampleData.length;
}

function readSensor() {
  if (channelId === "") {
    showSample();
    return;
  }

  var url = "https://api.thingspeak.com/channels/" + channelId + "/fields/1/last.json?api_key=" + readKey;

  fetch(url)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      var value = parseFloat(data.field1);
      if (timer === null) return;
      if (isNaN(value)) {
        showSample();
      } else {
        showReading(value, "Last ThingSpeak reading");
      }
    })
    .catch(function () {
      if (timer !== null) showSample();
    });
}

function stopSensor() {
  clearInterval(timer);
  timer = null;
  sensorButton.textContent = "Use sensor data";
  sensorStatus.textContent = "Manual mode";
}

sensorButton.onclick = function () {
  if (timer !== null) {
    stopSensor();
    return;
  }
  sensorButton.textContent = "Stop sensor data";
  timer = setInterval(readSensor, channelId === "" ? 3000 : 20000);
  readSensor();
};

slider.oninput = function () {
  stopSensor();
  updatePlant();
};

document.getElementById("year").textContent = new Date().getFullYear();