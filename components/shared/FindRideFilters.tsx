"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/lib/constants";

interface Props {
  defaultOrigin: string;
  defaultDestination: string;
  defaultDate: string;
}

export default function FindRideFilters({ defaultOrigin, defaultDestination, defaultDate }: Props) {
  const router = useRouter();
  const [origin, setOrigin] = useState(defaultOrigin);
  const [destination, setDestination] = useState(defaultDestination);
  const [date, setDate] = useState(defaultDate);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (origin) params.set("origin", origin);
    if (destination) params.set("destination", destination);
    if (date) params.set("date", date);
    router.push(`${ROUTES.findRide}?${params.toString()}`);
  }

  function handleClear() {
    setOrigin("");
    setDestination("");
    setDate("");
    router.push(ROUTES.findRide);
  }

  return (
    <form
      onSubmit={handleSearch}
      className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#F9FAFB] border rounded-lg"
    >
      <div className="space-y-1">
        <Label htmlFor="filter-origin" className="text-xs">
          From
        </Label>
        <Input
          id="filter-origin"
          placeholder="Origin"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="bg-white"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="filter-dest" className="text-xs">
          To
        </Label>
        <Input
          id="filter-dest"
          placeholder="Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="bg-white"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="filter-date" className="text-xs">
          Date
        </Label>
        <Input
          id="filter-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-white"
        />
      </div>
      <div className="flex gap-2 sm:col-span-3">
        <Button type="submit" className="flex-1">
          Search
        </Button>
        {(origin || destination || date) && (
          <Button type="button" variant="outline" onClick={handleClear}>
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}
