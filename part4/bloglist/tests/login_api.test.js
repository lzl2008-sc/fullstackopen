const { test, before, beforeEach, after, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const config = require('../utils/config')
const User = require('../models/user')

const api = supertest(app)

before(async () => {
  await mongoose.connect(config.MONGODB_URI)
  await User.init()
})

beforeEach(async () => {
  await User.deleteMany({})
  const passwordHash = await bcrypt.hash('secret', 10)
  await User.create({ username: 'liao', name: 'Liao', passwordHash })
})

after(async () => {
  await mongoose.connection.close()
})

describe('POST /api/login', () => {
  test('returns token for valid credentials', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'liao', password: 'secret' })
      .expect(200)

    assert.ok(response.body.token)
    assert.strictEqual(response.body.username, 'liao')
    assert.strictEqual(response.body.name, 'Liao')
  })

  test('returns 401 for wrong password', async () => {
    await api
      .post('/api/login')
      .send({ username: 'liao', password: 'wrong' })
      .expect(401)
  })

  test('returns 401 for nonexistent username', async () => {
    await api
      .post('/api/login')
      .send({ username: 'nobody', password: 'secret' })
      .expect(401)
  })
})