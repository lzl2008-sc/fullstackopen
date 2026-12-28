import { useEffect, useState } from 'react'
import axios from 'axios'
import Country from './components/Country'

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  const handleSearchChange = event => {
    setSearch(event.target.value)
    setSelected(null)
  }

  const filteredCountries = search
    ? countries.filter(country =>
        country.name.common.toLowerCase().includes(search.toLowerCase())
      )
    : []

  const renderResult = () => {
    if (!search) {
      return <p>Type a country name to search</p>
    }

    if (filteredCountries.length > 10) {
      return <p>Too many matches, specify another filter</p>
    }

    if (filteredCountries.length === 0) {
      return <p>No matches found</p>
    }

    if (filteredCountries.length === 1) {
      return <Country country={filteredCountries[0]} />
    }

    return (
      <div>
        {filteredCountries.map(country => (
          <div key={country.cca2 || country.name.common}>
            {country.name.common}{' '}
            <button onClick={() => setSelected(country)}>show</button>
          </div>
        ))}
        {selected && <Country country={selected} />}
      </div>
    )
  }

  return (
    <div>
      <div>
        find countries <input value={search} onChange={handleSearchChange} />
      </div>
      {renderResult()}
    </div>
  )
}

export default App