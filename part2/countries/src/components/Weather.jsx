import { useEffect, useState } from 'react'
import axios from 'axios'

const Weather = ({ capital, lat, lng }) => {
  const [weather, setWeather] = useState(undefined)

  useEffect(() => {
    if (lat === undefined || lng === undefined) {
      return
    }
    let cancelled = false
    axios
      .get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`
      )
      .then(response => {
        if (!cancelled) {
          setWeather(response.data.current_weather)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWeather(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [lat, lng])

  if (lat === undefined || lng === undefined) {
    return null
  }

  return (
    <div>
      <h3>Weather in {capital}</h3>
      {weather === undefined && <p>Loading weather...</p>}
      {weather === null && <p>Weather data is not available.</p>}
      {weather && (
        <>
          <p>Temperature: {weather.temperature} °C</p>
          <p>Wind: {weather.windspeed} m/s</p>
        </>
      )}
    </div>
  )
}

export default Weather