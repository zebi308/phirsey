"use client";

import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
import type { Map as LeafletMap, Marker } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { parsePlace, showPlace, type Place } from "@/lib/location";
import { TextField } from "./feedback";

const islamabad: [number, number] = [33.6938, 73.0652];

/** A map to tap, plus a box that takes the same place as text. The box is what gets saved. */
export function PlacePicker({ start }: { start: Place | null }) {
  const [value, setValue] = useState(start ? showPlace(start) : "");
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const pin = useRef<Marker | null>(null);
  const first = useRef(start);

  useEffect(() => {
    let stop = () => {};
    let gone = false;
    void import("leaflet").then(({ default: L }) => {
      if (gone || !box.current) return;
      const at = first.current;
      const m = L.map(box.current, { scrollWheelZoom: false }).setView(at ? [at.latitude, at.longitude] : islamabad, at ? 17 : 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' }).addTo(m);
      const marker = L.marker(m.getCenter(), { draggable: true, keyboard: false, icon: L.divIcon({ className: "", html: '<span class="map-pin"></span>', iconSize: [34, 34], iconAnchor: [17, 38] }) });
      if (at) marker.addTo(m);
      const choose = (p: { lat: number; lng: number }) => { const w = L.latLng(p.lat, p.lng).wrap(); setNote(""); setValue(showPlace({ latitude: w.lat, longitude: w.lng })); };
      m.on("click", (e) => { marker.setLatLng(e.latlng).addTo(m); choose(e.latlng); });
      marker.on("dragend", () => choose(marker.getLatLng()));
      const size = new ResizeObserver(() => m.invalidateSize());
      size.observe(box.current);
      map.current = m; pin.current = marker;
      stop = () => { size.disconnect(); m.remove(); map.current = null; pin.current = null; };
    }, () => setNote("The map didn’t load. You can still paste the location below."));
    return () => { gone = true; stop(); };
  }, []);

  const move = (p: Place | null) => {
    if (!map.current || !pin.current) return;
    if (!p) { pin.current.remove(); return; }
    pin.current.setLatLng([p.latitude, p.longitude]).addTo(map.current);
    map.current.setView([p.latitude, p.longitude], Math.max(map.current.getZoom(), 17));
  };
  const locate = () => {
    if (!navigator.geolocation) { setNote("This browser can’t find your location. Tap the map instead."); return; }
    setNote("Finding you");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { const p = { latitude: coords.latitude, longitude: coords.longitude }; setValue(showPlace(p)); move(p); setNote(coords.accuracy > 60 ? "This may be a little off. Drag the pin to your door." : ""); },
      () => setNote("We couldn’t get your location. Tap the map instead."),
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  return (
    <div className="grid gap-3">
      <div>
        <p className="font-bold">Place on the map <span className="font-normal text-slate">(optional)</span></p>
        <p className="mt-1 text-sm text-slate">Tap your front door. Customers with a wallet card can then see it when they’re nearby.</p>
      </div>
      <div ref={box} role="group" aria-label="Map. You can also type the location below." className="leaf-sm isolate h-64 w-full overflow-hidden bg-silver-100 ring-1 ring-silver-200" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={locate}><LocateFixed aria-hidden className="size-4" />I’m at the shop now</Button>
        {value && <Button type="button" variant="outline" size="sm" onClick={() => { setValue(""); move(null); setNote(""); }}>Clear</Button>}
      </div>
      <p role="status" className="text-sm font-medium text-burgundy empty:hidden">{note}</p>
      <TextField name="location" label="Location" optional value={value} onChange={(e) => { setValue(e.target.value); const p = parsePlace(e.target.value); if (p || !e.target.value.trim()) move(p); }} placeholder="33.720500, 73.056300" hint="Or right-click your shop in Google Maps, copy the two numbers and paste them here." />
    </div>
  );
}
