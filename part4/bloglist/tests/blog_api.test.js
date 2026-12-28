const { test, before, beforeEach, after, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const config = require('../utils/config')
const Blog = require('../models/blog')
const User = require('../models/user')
const { initialBlogs } = require('./test_helper')

const api = supertest(app)

let user
let token

before(async () => {
  await mongoose.connect(config.MONGODB_URI)
  await User.init()
  await Blog.init()
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secret', 10)
  user = await User.create({
    username: 'root',
    name: 'Superuser',
    passwordHash,
  })

  const loginResponse = await api
    .post('/api/login')
    .send({ username: 'root', password: 'secret' })
  token = loginResponse.body.token

  await Blog.create(
    initialBlogs.map(blog => ({ ...blog, user: user._id }))
  )
})

after(async () => {
  await mongoose.connection.close()
})

describe('GET /api/blogs', () => {
  test('returns blogs as JSON with the correct amount', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  test('blog identifier is named id', async () => {
    const response = await api.get('/api/blogs')
    const firstBlog = response.body[0]

    assert.ok(firstBlog.id)
    assert.strictEqual(firstBlog._id, undefined)
  })

  test('blog creator is populated with username and name only', async () => {
    const response = await api.get('/api/blogs')
    const firstBlog = response.body[0]

    assert.strictEqual(firstBlog.user.username, 'root')
    assert.strictEqual(firstBlog.user.name, 'Superuser')
    assert.strictEqual(firstBlog.user.passwordHash, undefined)
  })
})

describe('POST /api/blogs', () => {
  test('creates a new blog and increases the total count', async () => {
    const newBlog = {
      title: 'Understanding async in Node',
      author: 'Liao',
      url: 'https://example.com/async-node',
      likes: 4,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.title, newBlog.title)
    assert.strictEqual(response.body.author, newBlog.author)
    assert.strictEqual(response.body.likes, 4)
    assert.strictEqual(response.body.user.username, 'root')

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length + 1)
  })

  test('defaults likes to 0 when missing', async () => {
    const newBlog = {
      title: 'No likes yet',
      author: 'Liao',
      url: 'https://example.com/no-likes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('returns 400 when title is missing', async () => {
    const newBlog = {
      author: 'Liao',
      url: 'https://example.com/no-title',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('returns 400 when url is missing', async () => {
    const newBlog = {
      title: 'Missing url',
      author: 'Liao',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('returns 401 when token is missing', async () => {
    const newBlog = {
      title: 'No token blog',
      author: 'Liao',
      url: 'https://example.com/no-token',
    }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })
})

describe('DELETE /api/blogs/:id', () => {
  test('creator can delete own blog', async () => {
    const blogToDelete = initialBlogs[0]

    await api
      .delete(`/api/blogs/${blogToDelete._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length - 1)
    assert.strictEqual(
      blogsAtEnd.some(blog => blog.id === blogToDelete._id),
      false
    )
  })

  test('returns 403 when a non-creator tries to delete', async () => {
    await api.post('/api/users').send({
      username: 'other',
      name: 'Other User',
      password: 'secret',
    })

    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'other', password: 'secret' })

    await api
      .delete(`/api/blogs/${initialBlogs[0]._id}`)
      .set('Authorization', `Bearer ${loginResponse.body.token}`)
      .expect(403)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('returns 401 when token is missing', async () => {
    await api.delete(`/api/blogs/${initialBlogs[0]._id}`).expect(401)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })
})

describe('PUT /api/blogs/:id', () => {
  test('updates the likes of a blog', async () => {
    const blogToUpdate = initialBlogs[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate._id}`)
      .send({
        title: blogToUpdate.title,
        author: blogToUpdate.author,
        url: blogToUpdate.url,
        likes: 42,
      })
      .expect(200)

    assert.strictEqual(response.body.likes, 42)

    const updatedBlog = await Blog.findById(blogToUpdate._id)
    assert.strictEqual(updatedBlog.likes, 42)
  })
})