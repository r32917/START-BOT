import './App.css'
import TurnesCard from './TurnesCard'
import Chatbot from './Chatbot'


function App() {
  return (
    <>
      <div>
        <TurnesCard id={1} date={new Date()} />
        <Chatbot />
      </div>
    </>
  )
}

export default App
