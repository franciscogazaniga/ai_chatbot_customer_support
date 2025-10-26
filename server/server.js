import express from 'express'
import cors from 'cors'
import { getCustomerInfo } from './database_api.js'
import { getAIResponse } from './ai_api.js'

const app = express()
app.use(cors())
app.use(express.json())

const port = 3000

const chatHistory = {}

app.post("/support", async (req, res) => {
  // const email = "Larissa.Santos69@live.com"
  const email = req.body.email
  const message = req.body.message

  if(!(email in chatHistory)) {
    chatHistory[email] = [];
  }

  chatHistory[email].push({
    role: "user",
    parts: [{ text: message }] //this is how the Gemini works, each AI deals in a specific way
  })

  const customerInfo = await getCustomerInfo(email)
  const responseFromAI = await getAIResponse(customerInfo, chatHistory[email])

  chatHistory[email].push({
    role: "model",
    parts: [{ text: responseFromAI }] //this is how the Gemini works, each AI deals in a specific way
  })

  res.send(JSON.stringify({
    response: responseFromAI
  }))
})

app.listen(port, () => {
  console.log(`Servidor ouvindo na porta ${port}`)
})
