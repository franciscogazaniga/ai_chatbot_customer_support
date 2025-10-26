import { Pool } from 'pg';

const pool = new Pool({
  host: 'localhost',
  database: 'customer-chat'
})

async function getCustomerInfo(email) {
  const customer = await getCustomer(email)
  const purchases = await getCustomerPurchases(customer)

  return {
    customer: customer,
    purchases: purchases
  }
}

async function getCustomer(email) {
  const query = "SELECT * FROM customers WHERE email = $1"

  const customer = (await pool.query(query, [email])).rows[0]

  if(customer) {
    return customer
  }

  return null
}

async function getCustomerPurchases(customer){
  const query = "SELECT * FROM purchases WHERE customer_id = $1"
  const purchases = (await pool.query(query, [customer.id])).rows

  if(purchases) {
    return purchases
  }

  return null
}

export { getCustomerInfo }