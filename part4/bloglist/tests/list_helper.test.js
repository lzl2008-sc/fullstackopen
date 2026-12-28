const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')
const { initialBlogs } = require('./test_helper')

describe('dummy', () => {
  test('dummy returns one', () => {
    const blogs = []
    const result = listHelper.dummy(blogs)
    assert.strictEqual(result, 1)
  })
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('when list has only one blog equals the likes of that', () => {
    const listWithOneBlog = [initialBlogs[0]]
    assert.strictEqual(listHelper.totalLikes(listWithOneBlog), 7)
  })

  test('of a bigger list is calculated right', () => {
    assert.strictEqual(listHelper.totalLikes(initialBlogs), 36)
  })
})

describe('favorite blog', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), null)
  })

  test('of a bigger list is the one with most likes', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(initialBlogs), {
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      likes: 12,
    })
  })
})

describe('most blogs', () => {
  test('of a bigger list returns the author with most blogs', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(initialBlogs), {
      author: 'Robert C. Martin',
      blogs: 3,
    })
  })

  test('of empty list is null', () => {
    assert.strictEqual(listHelper.mostBlogs([]), null)
  })
})

describe('most likes', () => {
  test('of a bigger list returns the author with most total likes', () => {
    assert.deepStrictEqual(listHelper.mostLikes(initialBlogs), {
      author: 'Edsger W. Dijkstra',
      likes: 17,
    })
  })

  test('of empty list is null', () => {
    assert.strictEqual(listHelper.mostLikes([]), null)
  })
})