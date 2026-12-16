import { SCENE_BASE } from "@/config/site";
import "./cloud-floor.css";

/**
 * The hero's cloud sea, under the rest of the page: the same sky painting with its stars and moon masked
 * away, so only the clouds show, and no figure or clifftop. The clouds take the colour of whatever sky is
 * behind them (mix-blend-mode: luminosity): night blue in the card sections, dusk in Contact. They drift
 * slowly, as the hero's do.
 *
 * `pinned` keeps the clouds along the bottom of the screen while their section scrolls past, so the content
 * passes over a sea of cloud; otherwise they rest at the bottom of their section.
 */
export default function CloudFloor({ pinned = false }: { pinned?: boolean }) {
  const floor = (
    <div className="cf" data-pinned={pinned ? "true" : undefined} aria-hidden="true">
      <div className="cf-drift">
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative, cropped by CSS */}
        <img src={`${SCENE_BASE}sky.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
      </div>
    </div>
  );
  // pinned: a track as tall as the section, so the screen-tall floor sticks within it and never runs past its end
  return pinned ? (
    <div className="cf-track" aria-hidden="true">
      {floor}
    </div>
  ) : (
    floor
  );
}
