import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import Notification from './components/Notification'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)

  useEffect(() => {
    personService.getAll().then(initialPersons => {
      setPersons(initialPersons)
    })
  }, [])

  useEffect(() => {
    if (!message) {
      return
    }
    const timer = setTimeout(() => {
      setMessage(null)
    }, 5000)
    return () => clearTimeout(timer)
  }, [message])

  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  const addPerson = event => {
    event.preventDefault()

    const name = newName.trim()
    const number = newNumber.trim()

    if (!name || !number) {
      return
    }

    const existing = persons.find(
      person => person.name.toLowerCase() === name.toLowerCase()
    )

    if (existing) {
      const replace = window.confirm(
        `${existing.name} is already added to phonebook, replace the old number with a new one?`
      )
      if (!replace) {
        return
      }

      const changedPerson = { ...existing, number }

      personService
        .update(existing.id, changedPerson)
        .then(returnedPerson => {
          setPersons(
            persons.map(person =>
              person.id === existing.id ? returnedPerson : person
            )
          )
          setMessage({
            text: `Updated ${returnedPerson.name}'s number`,
            type: 'success',
          })
          setNewName('')
          setNewNumber('')
        })
        .catch(error => {
          if (error.response?.status === 404) {
            setPersons(persons.filter(person => person.id !== existing.id))
            setMessage({
              text: `Information of ${existing.name} has already been removed from server`,
              type: 'error',
            })
          } else {
            setMessage({
              text: error.response?.data?.error || 'Failed to update number',
              type: 'error',
            })
          }
        })
      return
    }

    const personObject = { name, number }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(persons.concat(returnedPerson))
        setMessage({ text: `Added ${returnedPerson.name}`, type: 'success' })
        setNewName('')
        setNewNumber('')
      })
      .catch(error => {
        setMessage({
          text: error.response?.data?.error || 'Failed to add person',
          type: 'error',
        })
      })
  }

  const deletePerson = (id, name) => {
    if (!window.confirm(`Delete ${name} ?`)) {
      return
    }

    personService
      .remove(id)
      .then(() => {
        setPersons(persons.filter(person => person.id !== id))
        setMessage({ text: `Deleted ${name}`, type: 'success' })
      })
      .catch(() => {
        setPersons(persons.filter(person => person.id !== id))
        setMessage({
          text: `Information of ${name} has already been removed from server`,
          type: 'error',
        })
      })
  }

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={message} />
      <Filter
        filter={filter}
        onChange={event => setFilter(event.target.value)}
      />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        name={newName}
        number={newNumber}
        onNameChange={event => setNewName(event.target.value)}
        onNumberChange={event => setNewNumber(event.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App