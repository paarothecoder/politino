"use client";
import './globals.css';
import MarketCard from '@/compo/Cards';
import {useEffect , useState} from 'react';
type pageprops ={
  country:string;
}

export default function page({country}:pageprops) {

  const [Cards ,setCard] = useState<Cards[]>([]);

   useEffect(() => {
     fetch("http://localhost:8000/cards")
    .then(res => res.json())
    .then(data => setCard(data));
   }, []);
  
const vol : string = "122"
               
   return (
  <>
<h1>{country}</h1>
<div className="grid grid-cols-1 py-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Cards.map((card, index)=> (
        <MarketCard key={index} name_ofcard={card.name} slug={card.slug} vol={vol} duration={card.duration} /> 
        ))}
      </div>
</>
   );
}


