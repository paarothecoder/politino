'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TopBar() {
   const [balance, setBalance] = useState<number | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [currentShares , setCurrentshares] = useState<number>(0);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    const interval = setInterval(()=>{
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('http://localhost:8000/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Unauthorized');
        const data = await res.json();
        setBalance(data.balance);
        setUsername(data.username);
        setCurrentshares(data.current_shares)
      })
      .catch(() => {
        localStorage.removeItem('token');
        setBalance(null);
        setUsername(null);
        setCurrentshares(0);
      });
    },2000);
  }, []); 

  const handleLogin = () => router.push('/login');

  const handleLogout = () => {
    localStorage.removeItem('token');
    setBalance(null);
    setUsername(null);
    router.push('/login');
  };


  return (
    <div className="w-full py-3 text-[#5c6d80]">
      <div className="flex justify-between items-center text-white font-medium">
        <div className="flex items-center gap-6">
          <span className="font-bold text-white text-3xl">Politino</span>
          <input
            type="text"
            placeholder="Search Politics"
            className="w-64 px-4 py-2 rounded-lg border focus:bg-[#1D2B3A] border-transparent focus:border-gray-400 focus:outline-none transition bg-[#2E445C]"
          />
        </div>

        <div className="flex items-center gap-6 text-base">
          {isMounted && username ? (
            <div className="flex items-center gap-4">
              <span className="bg-green-700 px-3 py-1 rounded text-sm">
                Balance: ${balance}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
              >
                Logout
              </button>
            </div>
          ) : (
            isMounted && (
              <button
                onClick={handleLogin}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
              >
                Login
              </button>
            )
          )}
        </div>
      </div>

      <div className="py-8">
        <ul className="flex font-bold text-sm gap-6">
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">India</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Trending</Link>
          </li>
          <div className="w-px h-5 bg-gray-600" />
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Global</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Middle East</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Europe</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">North America</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Africa</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">South America</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Oceania</Link>
          </li>
          <li className="hover:underline hover:text-white cursor-pointer">
            <Link href="#">Asia</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}