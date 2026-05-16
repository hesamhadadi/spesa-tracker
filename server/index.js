import { createApp } from './app.js'

const port = process.env.PORT || 4174
const app = createApp()

app.listen(port, () => {
  console.log(`Budgetino API running on http://localhost:${port}`)
})
