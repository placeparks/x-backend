// routes/twitter.js
const router = require('express').Router()
const axios  = require('axios')

/* ---------- Helpers ---------- */
function bearer(req) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) throw new Error('missing token')
  return token
}

/* ---------- GET /profile-and-tweets ----------
   Calls Twitter API: /2/users/me  +  /2/users/:id/tweets
------------------------------------------------*/
router.get('/profile-and-tweets', async (req, res) => {
  try {
    const token   = bearer(req)
    const headers = { Authorization: `Bearer ${token}` }

    const userRes   = await axios.get('https://api.twitter.com/2/users/me', { headers })
    const userId    = userRes.data.data.id
    const tweetsRes = await axios.get(
      `https://api.twitter.com/2/users/${userId}/tweets`,
      { headers }
    )

    res.json({ user: userRes.data.data, tweets: tweetsRes.data.data })
  } catch (err) {
    console.error('❌ /profile-and-tweets', err.response?.data || err.message)
    res.status(500).json({ error: 'Failed to fetch profile or tweets' })
  }
})

/* ---------- GET /metrics?ids= ---------- */
router.get('/metrics', async (req, res) => {
  try {
    const { ids } = req.query
    if (!ids) return res.status(400).json({ error: 'Missing tweet ids' })

    const token   = bearer(req)
    const headers = { Authorization: `Bearer ${token}` }

    const result = await axios.get('https://api.twitter.com/2/tweets', {
      headers,
      params: { ids, 'tweet.fields': 'public_metrics' },
    })

    res.json(result.data)
  } catch (err) {
    console.error('❌ /metrics', err.response?.data || err.message)
    res.status(500).json({ error: 'Failed to fetch tweet metrics' })
  }
})

module.exports = router
