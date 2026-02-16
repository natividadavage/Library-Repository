import { useState } from 'react'
import './App.css'
import ApiTester from '../login.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <ApiTester />
    </>
  )
}

export default App
