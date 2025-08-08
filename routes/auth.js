const express = require('express')
const axios = require('axios')
const crypto = require('crypto')
const router = express.Router()

// Ensure .env is loaded
require('dotenv').config()

const CLIENT_ID = process.env.TWITTER_CLIENT_ID
const CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET
const REDIRECT_URI = process.env.TWITTER_REDIRECT_URI

// DEBUG: Confirm environment variables are loaded
console.log("✅ Twitter OAuth Loaded")
console.log("CLIENT_ID:", CLIENT_ID)
console.log("REDIRECT_URI:", REDIRECT_URI)

function generateCodeVerifier() {
  return crypto.randomBytes(32).toString('hex')
}

function generateCodeChallenge(codeVerifier) {
  return crypto.createHash('sha256').update(codeVerifier).digest('base64url')
}

// Step 1: Redirect to Twitter Login
router.get('/login', (req, res) => {
  const codeVerifier = generateCodeVerifier()
  const codeChallenge = generateCodeChallenge(codeVerifier)
  const state = crypto.randomBytes(16).toString('hex')

  // Store verifier and state in cookies
  res.cookie('verifier', codeVerifier, { httpOnly: true })
  res.cookie('state', state, { httpOnly: true })

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'tweet.read users.read',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  })

  const authUrl = `https://twitter.com/i/oauth2/authorize?${params.toString()}`

  console.log("🔗 Redirecting to:", authUrl)
  res.redirect(authUrl)
})

// Step 2: Callback + Token Exchange
router.get('/callback', async (req, res) => {
  const { code } = req.query
  const verifier = req.cookies.verifier

  if (!code || !verifier) {
    return res.status(400).send('Missing code or verifier.')
  }

  const params = new URLSearchParams({
    code,
    grant_type: 'authorization_code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  })

  try {
   const tokenRes = await axios.post('https://api.twitter.com/2/oauth2/token', params.toString(), {
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Authorization': 'Basic ' + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')
  },
})


    const { access_token } = tokenRes.data

    console.log("✅ Access token received")
    // Redirect to frontend dashboard with token
    res.redirect(`http://localhost:3000/dashboard?token=${access_token}`)
  } catch (err) {
    console.error("❌ Token exchange failed:", err.response?.data || err.message)
    res.status(500).send('Token exchange failed.')
  }
})

module.exports = router
