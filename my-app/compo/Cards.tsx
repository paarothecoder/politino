'use client';
import Link from 'next/link';

type CardProp ={
  name_ofcard:string;
  vol:string;
  duration:string;
  slug:string;
}

export default function MarketCard({name_ofcard , vol, duration, slug} : CardProp) {
  return (
    <div className="bg-[#2f3f50] rounded-2xl transition-bg duration-300 w-full max-w-sm p-4 cursor-pointer border-px border-gray-200 hover:bg-[#394c61]">
      <Link href={`/${slug}`}>
      <h2 className="text-lg font-semibold text-white mb-2 line-clamp-2">
        {name_ofcard}
      </h2>
      </Link>

      <div className="flex justify-between items-center mb-3">
        <div className="w-1/2 pr-1">
          <div className="bg-green-100 text-green-700 text-sm rounded-md px-2 py-1 text-center">Yes</div>
          <div className="text-center mt-1 font-semibold text-gray-800">$0.65</div>
        </div>
        <div className="w-1/2 pl-1">
          <div className="bg-red-100 text-red-700 text-sm rounded-md px-2 py-1 text-center">No</div>
          <div className="text-center mt-1 font-semibold text-gray-800">$0.35</div>
        </div>
      </div>

      <div className="text-xs text-gray-500 flex justify-between">
        <span>{vol}</span>
        <span>{duration}</span>
      </div>
    </div>
  );
}

