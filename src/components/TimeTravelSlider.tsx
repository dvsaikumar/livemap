import React from 'react';
import { Clock } from 'lucide-react';

interface Snapshot {
  id: string;
  commit_hash: string;
  generated_at: string;
  graph_json_blob: any;
}

interface Props {
  snapshots: Snapshot[];
  currentIndex: number;
  onChange: (index: number) => void;
}

export default function TimeTravelSlider({ snapshots, currentIndex, onChange }: Props) {
  if (!snapshots || snapshots.length <= 1) return null;

  const currentSnapshot = snapshots[currentIndex];
  // Sort from oldest to newest for visual slider
  // snapshots is inherently newest to oldest from the API
  const maxIndex = snapshots.length - 1;

  // The slider value maps from 0 (oldest) to maxIndex (newest)
  // Because the array is sorted newest (0) to oldest (maxIndex), we need to invert
  const sliderValue = maxIndex - currentIndex;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Invert back to index
    const newIndex = maxIndex - parseInt(e.target.value, 10);
    onChange(newIndex);
  };

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 mt-8 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" />
          <h3 className="text-zinc-100 font-semibold">Time-Travel Simulator</h3>
        </div>
        <div className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded-md border border-indigo-500/20">
          {new Date(currentSnapshot.generated_at).toLocaleString()}
          <span className="ml-2 opacity-60">({currentSnapshot.commit_hash})</span>
        </div>
      </div>
      
      <div className="relative pt-2 pb-6 px-4">
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={sliderValue}
          onChange={handleSliderChange}
          className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-all"
        />
        <div className="flex justify-between text-xs text-zinc-500 mt-2 absolute w-full left-0 px-4">
          <span>Oldest</span>
          <span>Newest</span>
        </div>
      </div>
    </div>
  );
}
