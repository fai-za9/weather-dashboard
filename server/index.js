require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE = "https://api.openweathermap.org/data/2.5";

function formatTime(timestamp) {
  return new Date(timestamp * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapCondition(weatherId) {
  if (weatherId >= 200 && weatherId < 300) return "Thunderstorms";
  if (weatherId >= 300 && weatherId < 400) return "Light Rain";
  if (weatherId >= 400 && weatherId < 500) return "Drizzle";
  if (weatherId >= 500 && weatherId < 600) return "Rain";
  if (weatherId >= 600 && weatherId < 700) return "Snow";
  if (weatherId >= 700 && weatherId < 800) return "Foggy";
  if (weatherId === 800) return "Sunny";
  if (weatherId === 801) return "Partly Cloudy";
  if (weatherId === 802) return "Cloudy";
  if (weatherId >= 803) return "Overcast";
  return "Clear";
}

function getEmoji(weatherId) {
  if (weatherId >= 200 && weatherId < 300) return "\u26C8\uFE0F";
  if (weatherId >= 300 && weatherId < 600) return "\uD83C\uDF27\uFE0F";
  if (weatherId >= 600 && weatherId < 700) return "\u2744\uFE0F";
  if (weatherId >= 700 && weatherId < 800) return "\uD83C\uDF2B\uFE0F";
  if (weatherId === 800) return "\u2600\uFE0F";
  if (weatherId === 801) return "\uD83C\uDF24\uFE0F";
  if (weatherId >= 802) return "\u2601\uFE0F";
  return "\u2600\uFE0F";
}

const COUNTRY_NAMES = {
  AF:"Afghanistan",AL:"Algeria",AR:"Argentina",AU:"Australia",AT:"Austria",
  BD:"Bangladesh",BE:"Belgium",BO:"Bolivia",BR:"Brazil",BG:"Bulgaria",
  CA:"Canada",CL:"Chile",CN:"China",CO:"Colombia",CR:"Costa Rica",
  HR:"Croatia",CU:"Cuba",CZ:"Czech Republic",DK:"Denmark",DO:"Dominican Republic",
  EC:"Ecuador",EG:"Egypt",SV:"El Salvador",EE:"Estonia",ET:"Ethiopia",
  FI:"Finland",FR:"France",DE:"Germany",GH:"Ghana",GR:"Greece",
  GT:"Guatemala",HN:"Honduras",HK:"Hong Kong",HU:"Hungary",IS:"Iceland",
  IN:"India",ID:"Indonesia",IR:"Iraq",IE:"Ireland",IL:"Israel",
  IT:"Italy",JM:"Jamaica",JP:"Japan",JO:"Jordan",KZ:"Kazakhstan",
  KE:"Kenya",KR:"South Korea",KW:"Kuwait",LV:"Latvia",LB:"Lebanon",
  LT:"Lithuania",MG:"Madagascar",MW:"Malawi",MY:"Malaysia",MX:"Mexico",
  MA:"Morocco",MZ:"Mozambique",NL:"Netherlands",NG:"Nigeria",MK:"North Macedonia",
  NO:"Norway",PK:"Pakistan",PA:"Panama",PY:"Paraguay",PE:"Peru",
  PH:"Philippines",PL:"Poland",PT:"Portugal",QA:"Qatar",RO:"Romania",
  RU:"Russia",SA:"Saudi Arabia",SN:"Senegal",RS:"Serbia",SG:"Singapore",
  SK:"Slovakia",SI:"Slovenia",ZA:"South Africa",ES:"Spain",LK:"Sri Lanka",
  SE:"Sweden",CH:"Switzerland",TW:"Taiwan",TZ:"Tanzania",TH:"Thailand",
  TT:"Trinidad and Tobago",TN:"Tunisia",TR:"Turkey",UG:"Uganda",UA:"Ukraine",
  AE:"United Arab Emirates",GB:"United Kingdom",US:"United States",UY:"Uruguay",
  VE:"Venezuela",VN:"Vietnam",YE:"Yemen",ZM:"Zambia",ZW:"Zimbabwe",
};

function countryName(code) {
  return COUNTRY_NAMES[code] || code;
}

function windDirection(deg) {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
}

app.get("/weather", async (req, res) => {
  const city = req.query.city || "Abuja";

  if (!API_KEY) {
    return res.status(500).json({
      error: "API key not configured. Set OPENWEATHER_API_KEY in server/.env",
    });
  }

  try {
    const weatherRes = await fetch(
      `${BASE}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    if (!weatherRes.ok) {
      return res.status(404).json({ error: `City "${city}" not found` });
    }
    const weather = await weatherRes.json();

    const forecastRes = await fetch(
      `${BASE}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    const forecast = forecastRes.ok ? await forecastRes.json() : null;

    const hourly = [];
    if (forecast && forecast.list) {
      for (let i = 0; i < Math.min(8, forecast.list.length); i++) {
        const item = forecast.list[i];
        const h = new Date(item.dt * 1000).getHours();
        hourly.push({
          time: i === 0 ? "Now" : `${h}:00`,
          hour: h,
          icon: getEmoji(item.weather[0].id),
          temp: Math.round(item.main.temp),
        });
      }
    }

    const weekly = [];
    if (forecast && forecast.list) {
      const dailyMap = {};
      forecast.list.forEach((item) => {
        const date = new Date(item.dt * 1000).toLocaleDateString([], { weekday: "short" });
        if (!dailyMap[date]) {
          dailyMap[date] = {
            day: date,
            icon: getEmoji(item.weather[0].id),
            condition: mapCondition(item.weather[0].id),
            high: item.main.temp_max,
            low: item.main.temp_min,
            rain: item.pop ? Math.round(item.pop * 100) : 0,
          };
        } else {
          dailyMap[date].high = Math.max(dailyMap[date].high, item.main.temp_max);
          dailyMap[date].low = Math.min(dailyMap[date].low, item.main.temp_min);
          if (item.pop) dailyMap[date].rain = Math.max(dailyMap[date].rain, Math.round(item.pop * 100));
        }
      });
      const days = Object.values(dailyMap);
      for (let i = 0; i < Math.min(7, days.length); i++) {
        weekly.push({
          ...days[i],
          high: Math.round(days[i].high),
          low: Math.round(days[i].low),
        });
      }
    }

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    res.json({
      city: weather.name,
      country: countryName(weather.sys.country),
      lat: weather.coord.lat,
      lon: weather.coord.lon,
      elevation: Math.round(weather.main.sea_level || weather.main.grnd_level || 0),
      temperature: Math.round(weather.main.temp),
      condition: mapCondition(weather.weather[0].id),
      conditionIcon: getEmoji(weather.weather[0].id),
      humidity: weather.main.humidity,
      wind: Math.round(weather.wind.speed * 3.6),
      windDeg: weather.wind.deg || 0,
      windDir: windDirection(weather.wind.deg || 0),
      pressure: weather.main.pressure,
      uv: weather.main.temp > 25 ? 7 : weather.main.temp > 20 ? 5 : weather.main.temp > 15 ? 3 : 2,
      visibility: Math.round((weather.visibility || 10000) / 1000),
      sunrise: formatTime(weather.sys.sunrise),
      sunset: formatTime(weather.sys.sunset),
      sunriseTs: weather.sys.sunrise,
      sunsetTs: weather.sys.sunset,
      hourly: hourly.length
        ? hourly
        : [{ time: "Now", hour: new Date().getHours(), icon: getEmoji(weather.weather[0].id), temp: Math.round(weather.main.temp) }],
      weekly: weekly.length
        ? weekly
        : [{ day: dayNames[new Date().getDay()], icon: getEmoji(weather.weather[0].id), condition: mapCondition(weather.weather[0].id), high: Math.round(weather.main.temp + 3), low: Math.round(weather.main.temp - 4), rain: 0 }],
    });
  } catch (err) {
    console.error("OpenWeather API error:", err.message);
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
