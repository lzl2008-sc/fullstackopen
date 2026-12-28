const { test, before, beforeEach, after, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const config = require('../utils/config')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

before(async () => {
  await mongoose.connect(config.MONGODB_URI)
  await User.init()
  await Blog.init()
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
})

after(async () => {
  await mongoose.connection.close()
})

describe('POST /api/users', () => {
  test('creates a new user with username and name', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Liao Zhe Long', password: 'secret' })
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.username, 'liao')
    assert.strictEqual(response.body.name, 'Liao Zhe Long')
    assert.strictEqual(response.body.passwordHash, undefined)
    assert.ok(response.body.id)
  })

  test('password is stored as a hash', async () => {
    await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Liao', password: 'secret' })
      .expect(201)

    const user = await User.findOne({ username: 'liao' })
    assert.ok(user.passwordHash)
    assert.notStrictEqual(user.passwordHash, 'secret')
  })

  test('returns 400 when password is missing', async () => {
    await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Liao' })
      .expect(400)
  })

  test('returns 400 when password is shorter than 3 characters', async () => {
    await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Liao', password: 'ab' })
      .expect(400)
  })

  test('returns 400 when username is missing', async () => {
    await api
      .post('/api/users')
      .send({ name: 'Liao', password: 'secret' })
      .expect(400)
  })

  test('returns 400 when username is shorter than 3 characters', async () => {
    await api
      .post('/api/users')
      .send({ username: 'ab', name: 'Liao', password: 'secret' })
      .expect(400)
  })

  test('returns a proper error when username is not unique', async () => {
    await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Liao', password: 'secret' })
      .expect(201)

    const response = await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Another Liao', password: 'secret' })
      .expect(400)

    assert.match(response.body.error, /username.*unique/i)
  })
})

describe('GET /api/users', () => {
  test('returns users and their blogs', async () => {
    await api
      .post('/api/users')
      .send({ username: 'liao', name: 'Liao', password: 'secret' })
      .expect(201)

    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'liao', password: 'secret' })

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${loginResponse.body.token}`)
      .send({
        title: 'A user blog',
        author: 'Liao',
        url: 'https://example.com/user-blog',
      })
      .expect(201)

    const response = await api.get('/api/users').expect(200)

    assert.strictEqual(response.body.length, 1)
    assert.strictEqual(response.body[0].username, 'liao')
    assert.strictEqual(response.body[0].blogs.length, 1)
    assert.strictEqual(response.body[0].blogs[0].title, 'A user blog')
    assert.strictEqual(response.body[0].blogs[0].author, 'Liao')
    assert.strictEqual(
      response.body[0].blogs[0].url,
      'https://example.com/user-blog'
    )
  })
})