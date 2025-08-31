'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';


type Card = {
  name: string;
  duration: string;
  slug: string;
};

export default function CardPage() {
  const [graphData, setGraphData] = useState([]);
  const [yesToken , setyesToken] = useState(0);
  const [noToken , setnoToken] = useState(0);
const [selectedOption, setSelectedOption] = useState<'YES' | 'NO' | null>(null);
  const [shares, setShares] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const defaultPrice = 25;
  const [tradingPrice , setTradingprice] = useState(1);
  const handleTrade = async (type_S: 'BUY' | 'SELL') => {
  if (!selectedOption || !shares) {
    alert('Please select YES or NO and enter number of shares.');
    return;
  }

const payload = {
  type_S,
  decision: selectedOption,
  shares: parseInt(shares),
  price: parseFloat(customPrice),
};

  try {
   const token = localStorage.getItem('token');

const response = await fetch(`http://localhost:8000/${slug}/trade`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`, 
  },
  body: JSON.stringify(payload),
});

const data = await response.json();

if (!response.ok) {
  throw new Error(data.detail || 'Trade failed');
}


    console.log('Trade successful:', data);
  } catch (error) {
    console.error('Trade error:', error);
    alert('Trade failed.');
  }
};

  const { slug } = useParams(); 
  const [card, setCard] = useState<Card | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

  const interval = setInterval(() => {

      fetch(`http://localhost:8000/${slug}/tp`)
      .then(res => res.json())
      .then(data => {
        setGraphData(data.graph);   
        setTradingprice(data.price); 
      });

    // 2️⃣ Fetch Portfolio
    fetch(`http://localhost:8000/${slug}/portfolio`, {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    })
      .then(res => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then(data => {
        setyesToken(data.YES);
        setnoToken(data.NO);
      })
      .catch(() => {
        setyesToken(0);
        setnoToken(0);
      });
  }, 2000);
    if (!slug) return;

    fetch(`http://localhost:8000/${slug}`)
      .then(res => res.json())
      .then(data => setCard(data))
      .catch(() => {});
  }, [slug]);

  const MarketPrice = (sharevalue: number) => {
    setCustomPrice(sharevalue * tradingPrice);
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const sharevalue = Number(e.target.value);
  setShares(sharevalue);         
  MarketPrice(sharevalue); 
  };

  if (!card) return <div className="text-white">Loading card...</div>;

  return (
    <div className="w-full flex flex-col md:flex-row justify-between mt-5 gap-10 text-white">
  {/* Left Section: Chart + Info */}
  <div className="w-full md:w-[70%] flex flex-col">
    <h1 className="text-lg font-medium">{card.name}</h1>
    <p className="text-sm mt-2">{card.duration}</p>

    {/* Chart */}
    <div className="w-[70%] h-80 bg-[#1d2b3a] mt-6 rounded-xl p-4 ">
    <ResponsiveContainer width="100%" height="100%">
    <LineChart data={graphData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
      <CartesianGrid stroke="#000000" horizontal={true} vertical={false} strokeDasharray="3 3" />
      <XAxis dataKey="dater" stroke="#94a3b8" tickLine={false} axisLine={false} />
      <YAxis
        stroke="#94a3b8"
        tickFormatter={(val) => `$${val}`}
        domain={['auto', 'auto']} 
        tickLine={false}
        axisLine={false}
      />
      <Tooltip
        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
        labelStyle={{ color: '#cbd5e1' }}
        formatter={(value: number) => `$${value}`}
      />
      <Line type="monotone" dataKey="A" stroke="#8b5cf6" strokeWidth={2} dot={false} />
    </LineChart>
  </ResponsiveContainer>
      <h1 className="text-lg mt-4">Trading at: {tradingPrice}</h1>
    </div>
  </div>


  <div className="w-full md:w-[28%] flex flex-col space-y-6">
 
    <div className="border border-gray-600 rounded-xl p-6 bg-[#1d2b3a] shadow-2xl">
      <p className='text-lg font-semibold'>
        TOKENS
      </p>
      <p className="font-semibold">YES : {yesToken} , NO: {noToken}</p>
  
    </div>


    <div className="border border-gray-600 rounded-xl p-6 bg-[#1d2b3a] shadow-2xl space-y-6">
      <h2 className="text-lg font-semibold text-slate-200">Place Trade</h2>


      <div className="flex justify-between gap-4">
        {['YES', 'NO'].map((option) => (
          <button
            key={option}
            onClick={() => setSelectedOption((prev) => (prev === option ? null : option))}
            className={`flex-1 py-2 rounded-lg border text-sm font-semibold transition-all duration-200 ${
              selectedOption === option
                ? 'bg-white text-black border-gray-500'
                : 'bg-transparent border-gray-600 hover:bg-gray-800'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="w-full h-px bg-gray-600" />

 
      <div className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-slate-400">Shares</label>
          <input
            type="number"
            placeholder="Enter number of shares"
            value={shares}
            onChange={handleChange}
            className="w-full bg-transparent border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="text-sm text-slate-400">Custom Price</label>
          <input
            type="number"
            placeholder={`Default $${defaultPrice}`}
            value={customPrice}
            onChange={(e) => setCustomPrice(e.target.value)}
            className="w-full bg-transparent border border-gray-600 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>


        <div className="flex gap-4 pt-2">
          <button
            onClick={() => handleTrade('BUY')}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold"
          >
            BUY
          </button>
          <button
            onClick={() => handleTrade('SELL')}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold"
          >
            SELL
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

  );
}
