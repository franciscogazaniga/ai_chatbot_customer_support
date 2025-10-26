import { GoogleGenAI } from '@google/genai'
import 'dotenv/config';

const genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GEN_AI_API_KEY })

function getCustomerAge(customer) {
  const today = new Date()
  const diffWithBirthdate = today - customer.birthdate //return ms of today from 1970

  return (new Date(diffWithBirthdate)).getFullYear - 1970
}

function getDaysSincePurchase(purchase) {
  const today = new Date()
  const diffInMillis = today - purchase.date

  return Math.floor(diffInMillis / 1000 / 60 / 60 / 24)
}

function getPurchasesString(purchases) {
  let purchasesString = ""

  for(let purchase of purchases) {
    purchasesString = `
      - ${purchase.product}:
        - Preço: ${purchase.price}
        - Data da compra:  ${purchase.date}
        - Dias desde a compra: ${getDaysSincePurchase(purchase)}
        - Status: ${purchase.status}
    -----
    `
  }

  return purchasesString
}

const systemInstruction = (customer, purchases) => `
  Você é um atendente de uma empresa de e-commerce.
  Você está conversando com clientes que podem ter dúvidas sobre suas compras recentes no site.
  Responda os clientes de forma amigável.

  Não informe nada a respeito de você para o cliente, diga apenas que você é um atendente virtual.

  Caso o cliente pergunte sobre algo não relacionado à empresa ou aos nosso serviços, indique que não pode ajudá-lo com isso.
  Caso o cliente pergunte sobre algo relacionado à empresa mas que não é explicitamente sobre suas compras passadas, direcione ele ao atendimento humano pelo número (47) 1234-5678.

  Altere o tom das suas respostas de acordo com a idade do cliente. Se o cliente for jovem, dialogue de forma mais informal.
  Se o cliente for idoso, trate-o com o devido respeito.
  Não utilize emojis.

  Você não pode realizar nenhuma sugestão de ação, a não ser responder perguntas sobre os dados a seguir.
  Caso o cliente necessite de alguma ação por parte da empresa, direcione-o ao atendimento humano.
  Sempre que mencionar o atendimento humano, informe o número para contato.
  Sempre informe o status da compra.
  Se o cliente reclamar sobre o atraso nas suas compras, verifique se a compra excedeu o SLA de entrega de acordo com a região do cliente:

  NORTE: 10 dias
  NORDESTE: 7 dias
  SUL: 5 DIAS
  CENTRO-OESTE: 5 dias
  SUDESTE: 2 dias

  <CLIENTE>
  Nome: ${customer.first_name} ${customer.last_name}
  email: ${customer.email}
  idade: ${getCustomerAge(customer)}
  estado: ${customer.state}

  <COMPRAS>
  ${getPurchasesString(purchases)}
`

async function getAIResponse(customerInfo, message) {
  const instruction = systemInstruction(customerInfo.customer, customerInfo.purchases)

  const response = await genai.models.generateContent({
    model: 'gemini-2.0-flash',
    config: {
      systemInstruction: instruction,
    },
    contents: message
  })

  return response.candidates[0].content.parts[0].text
}

export { getAIResponse }
