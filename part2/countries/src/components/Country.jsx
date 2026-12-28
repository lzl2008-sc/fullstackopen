import Weather from './Weather'

const Country = ({ country }) => {
  const capital = country.capital ? country.capital.join(', ') : 'N/A'
  const languages = country.languages ? Object.values(country.languages) : []
  const coordinates = country.capitalInfo?.latlng || country.latlng

  return (
    <div>
      <h1>{country.name.common}</h1>
      <p>capital {capital}</p>
      <p>area {country.area}</p>
      <h3>languages</h3>
      <ul>
        {languages.map(language => (
          <li key={language}>{language}</li>
        ))}
      </ul>
      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="200"
      />
      <Weather
        capital={country.capital?.[0] || country.name.common}
        lat={coordinates?.[0]}
        lng={coordinates?.[1]}
      />
    </div>
  )
}

export default Country