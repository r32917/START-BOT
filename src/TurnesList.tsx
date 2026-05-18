import "./TurnesList.css"
import { useState } from "react";

export default function TurnesList() {

    // Kהמשיך בבית
    const [count, setCount] = useState(0)
    // const list = [1,2,3]
    // const [a,b,c] = list

    return <div>
        <button onClick={ () => {
            console.log('count: ', count);
            setCount(count + 1)
            setCount((prev) => prev + 1)
                } }>+</button>
        { count }
        <button onClick={ () => {
            console.log('count: ', count);
            setCount(count - 1); 
        } }>-</button>
    </div>
}