require('dotenv').config()

const mongoose = require('mongoose')

if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

const password = process.argv[2]
const name = process.argv[3]
const number = process.argv[4]

// If MONGODB_URI still has the <password> placeholder, replace it with the
// password given as argument. Otherwise the password already in .env is used.
const url = process.env.MONGODB_URI.includes('<password>')
  ? process.env.MONGODB_URI.replace('<password>', encodeURIComponent(password))
  : process.env.MONGODB_URI

mongoose.set('strictQuery', false)

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

mongoose
  .connect(url)
  .then(() => {
    if (name && number) {
      const person = new Person({ name, number })
      return person.save().then(() => {
        console.log(`added ${name} number ${number} to phonebook`)
      })
    }

    return Person.find({}).then(persons => {
      console.log('phonebook:')
      persons.forEach(person => {
        console.log(`${person.name} ${person.number}`)
      })
    })
  })
  .then(() => {
    return mongoose.connection.close()
  })
  .catch(error => {
    console.log(error.message)
    return mongoose.connection.close()
  })