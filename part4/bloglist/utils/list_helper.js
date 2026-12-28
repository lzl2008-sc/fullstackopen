const dummy = () => {
  return 1
}

const totalLikes = blogs => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = blogs => {
  if (blogs.length === 0) {
    return null
  }

  const favorite = blogs.reduce((best, blog) =>
    blog.likes > best.likes ? blog : best
  )

  return {
    title: favorite.title,
    author: favorite.author,
    likes: favorite.likes,
  }
}

const mostBlogs = blogs => {
  if (blogs.length === 0) {
    return null
  }

  const counts = new Map()
  blogs.forEach(blog => {
    counts.set(blog.author, (counts.get(blog.author) || 0) + 1)
  })

  let topAuthor = null
  let topCount = 0
  counts.forEach((count, author) => {
    if (count > topCount) {
      topAuthor = author
      topCount = count
    }
  })

  return { author: topAuthor, blogs: topCount }
}

const mostLikes = blogs => {
  if (blogs.length === 0) {
    return null
  }

  const likesByAuthor = new Map()
  blogs.forEach(blog => {
    likesByAuthor.set(
      blog.author,
      (likesByAuthor.get(blog.author) || 0) + blog.likes
    )
  })

  let topAuthor = null
  let topLikes = 0
  likesByAuthor.forEach((likes, author) => {
    if (likes > topLikes) {
      topAuthor = author
      topLikes = likes
    }
  })

  return { author: topAuthor, likes: topLikes }
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}